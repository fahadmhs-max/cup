import { Injectable } from '@nestjs/common';
import { UserService } from '../../user/user.service';
import { RestaurantService } from '../../restaurant/restaurant.service';
import { RestaurantApprovalStatus } from '../../restaurant/enums';
import { CategoryService } from '../../category/category.service';
import { AdminUsersService } from '../users/admin-users.service';
import { AdminRestaurantsService } from '../restaurants/admin-restaurants.service';
import { AdminBannersService } from '../banners/admin-banners.service';
import { OverviewData, OverviewStat, SignupsByDayEntry } from './interfaces';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const RECENT_LIMIT = 5;

@Injectable()
export class AdminOverviewService {
  constructor(
    private readonly userService: UserService,
    private readonly restaurantService: RestaurantService,
    private readonly categoryService: CategoryService,
    private readonly bannersService: AdminBannersService,
    private readonly adminUsersService: AdminUsersService,
    private readonly adminRestaurantsService: AdminRestaurantsService,
  ) {}

  async getOverview(): Promise<OverviewData> {
    const now = new Date();

    const startThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalUsers,
      totalRestaurants,
      pendingApprovals,
      categories,
      activeBanners,
      usersThisMonth,
      usersLastMonth,
      restaurantsThisMonth,
      restaurantsLastMonth,
      recentSignups,
      awaitingApproval,
      signupsByDay,
    ] = await Promise.all([
      this.userService.count(),
      this.restaurantService.countAll(),
      this.restaurantService.countByApproval(RestaurantApprovalStatus.PENDING),
      this.categoryService.count(),
      this.bannersService.countActive(),
      this.userService.countCreatedBetween(startThisMonth, now),
      this.userService.countCreatedBetween(startLastMonth, startThisMonth),
      this.restaurantService.countCreatedBetween(startThisMonth, now),
      this.restaurantService.countCreatedBetween(
        startLastMonth,
        startThisMonth,
      ),
      this.adminUsersService.listRecent(RECENT_LIMIT),
      this.adminRestaurantsService.listAwaitingApproval(RECENT_LIMIT),
      this.buildSignupsByDay(now),
    ]);

    const stats: OverviewStat[] = [
      {
        key: 'totalUsers',
        value: totalUsers,
        delta: this.pctChange(usersThisMonth, usersLastMonth),
      },
      {
        key: 'totalRestaurants',
        value: totalRestaurants,
        delta: this.pctChange(restaurantsThisMonth, restaurantsLastMonth),
      },
      { key: 'pendingApprovals', value: pendingApprovals, delta: 0 },
      { key: 'categories', value: categories, delta: 0 },
      { key: 'activeBanners', value: activeBanners, delta: 0 },
    ];

    return { stats, recentSignups, awaitingApproval, signupsByDay };
  }

  private async buildSignupsByDay(now: Date): Promise<SignupsByDayEntry[]> {
    const days: { start: Date; end: Date; label: string }[] = [];

    for (let offset = 6; offset >= 0; offset--) {
      const start = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - offset,
      );

      const end = new Date(start);

      end.setDate(end.getDate() + 1);
      days.push({ start, end, label: WEEKDAYS[start.getDay()] });
    }

    const counts = await Promise.all(
      days.map((day) =>
        this.userService.countCreatedBetween(day.start, day.end),
      ),
    );

    return days.map((day, index) => ({
      label: day.label,
      value: counts[index],
    }));
  }

  private pctChange(current: number, previous: number): number {
    if (previous === 0) {
      return current > 0 ? 100 : 0;
    }

    return Math.round(((current - previous) / previous) * 1000) / 10;
  }
}
