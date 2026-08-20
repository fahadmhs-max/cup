import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators';
import { UserDocument } from '../user/models/user.schema';
import { RestaurantService } from './restaurant.service';
import { CreateRestaurantDto, UpdateRestaurantDto } from './dto';

@ApiTags('Restaurants')
@ApiBearerAuth()
@Controller({ path: 'restaurants', version: '1' })
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create the current user's restaurant." })
  create(@CurrentUser() user: UserDocument, @Body() dto: CreateRestaurantDto) {
    return this.restaurantService.createForOwner(user._id, dto);
  }

  @Get()
  @ApiOperation({ summary: "Get the current user's restaurant." })
  getMine(@CurrentUser() user: UserDocument) {
    return this.restaurantService.getForOwner(user._id);
  }

  @Patch()
  @ApiOperation({ summary: "Update the current user's restaurant." })
  updateMine(
    @CurrentUser() user: UserDocument,
    @Body() dto: UpdateRestaurantDto,
  ) {
    return this.restaurantService.updateForOwner(user._id, dto);
  }

  @Patch('status')
  @ApiOperation({
    summary: "Toggle the current user's restaurant active/inactive.",
  })
  toggleStatus(@CurrentUser() user: UserDocument) {
    return this.restaurantService.toggleStatusForOwner(user._id);
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete the current user's restaurant." })
  deleteMine(@CurrentUser() user: UserDocument) {
    return this.restaurantService.removeForOwner(user._id);
  }
}
