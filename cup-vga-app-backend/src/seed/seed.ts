/**
 * Database seeder for local/admin-dashboard testing.
 *
 * Strategy: WIPE-then-SEED. Every run clears the seeded collections and inserts
 * a fresh, deterministic dataset — so running it repeatedly never duplicates
 * data and always yields the same shape. The `admins` collection is left
 * untouched (the boot-time admin seeder keeps your login working).
 *
 * Run:  pnpm seed
 */
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AppModule } from '../app.module';
import { BcryptService } from '../shared/providers';
import { CategoryDocument } from '../modules/category/models/category.schema';
import { UserDocument } from '../modules/user/models/user.schema';
import { RestaurantDocument } from '../modules/restaurant/models/restaurant.schema';
import { OfferDocument } from '../modules/offer/models/offer.schema';
import { FavoriteDocument } from '../modules/favorite/models/favorite.schema';
import { BannerDocument } from '../modules/admin/banners/models/banner.schema';
import { ContactCampaignDocument } from '../modules/admin/contact/models/contact-campaign.schema';
import {
  DayOfWeek,
  RestaurantApprovalStatus,
  RestaurantStatus,
} from '../modules/restaurant/enums';
import { OfferStatus } from '../modules/offer/enums';

// ---- Image helpers (white background, always-valid URLs, swap for a CDN later) ----
const enc = (s: string) => encodeURIComponent(s);
const categoryImg = (name: string) =>
  `https://placehold.co/300x300/FFFFFF/C36B2C/png?text=${enc(name)}`;
const avatarImg = (name: string) =>
  `https://ui-avatars.com/api/?background=FFFFFF&color=C36B2C&size=256&name=${enc(name)}`;
const logoImg = (name: string) =>
  `https://placehold.co/256x256/FFFFFF/C36B2C/png?text=${enc(name)}`;
const docImg = (label: string) =>
  `https://placehold.co/800x600/FFFFFF/333333/png?text=${enc(label)}`;
const offerImg = (label: string) =>
  `https://placehold.co/600x400/FFFFFF/C36B2C/png?text=${enc(label)}`;
const bannerImg = (label: string) =>
  `https://placehold.co/1200x400/FFFFFF/C36B2C/png?text=${enc(label)}`;

// ---- Static, meaningful seed inputs ----
const CATEGORIES = [
  'Burgers',
  'Pizza',
  'Sushi',
  'Coffee',
  'Desserts',
  'Seafood',
  'BBQ & Grill',
  'Bakery',
  'Salads',
  'Sandwiches',
  'Breakfast',
  'Ice Cream',
  'Juices & Smoothies',
  'Pasta',
  'Tacos',
  'Steakhouse',
  'Vegan',
  'Shawarma',
];

const USER_NAMES = [
  'Ahmed Al-Sabah',
  'Sara Khan',
  'Mohammed Ali',
  'Fatima Hassan',
  'Omar Youssef',
  'Layla Ahmed',
  'Yousef Ibrahim',
  'Noura Saleh',
  'Khalid Mansour',
  'Mariam Abdullah',
  'Hassan Tariq',
  'Aisha Malik',
  'Abdullah Nasser',
  'Huda Kareem',
  'Faisal Rashid',
  'Dana Sultan',
  'Tariq Jassim',
  'Reem Adel',
];

const STORES: {
  name: string;
  category: string;
  description: string;
  area: string;
}[] = [
  {
    name: 'Burger Hub',
    category: 'Burgers',
    description: 'Juicy smash burgers and loaded fries.',
    area: 'Salmiya',
  },
  {
    name: 'Pizza Palace',
    category: 'Pizza',
    description: 'Wood-fired pizzas with fresh toppings.',
    area: 'Hawally',
  },
  {
    name: 'Sushi Zen',
    category: 'Sushi',
    description: 'Fresh sushi, sashimi and bento boxes.',
    area: 'Kuwait City',
  },
  {
    name: 'Bean & Brew',
    category: 'Coffee',
    description: 'Specialty coffee and cozy corners.',
    area: 'Jabriya',
  },
  {
    name: 'Sweet Tooth',
    category: 'Desserts',
    description: 'Cakes, waffles and decadent desserts.',
    area: 'Mangaf',
  },
  {
    name: 'Ocean Catch',
    category: 'Seafood',
    description: 'Daily fresh catch and grilled seafood.',
    area: 'Fahaheel',
  },
  {
    name: 'Smoky Grill',
    category: 'BBQ & Grill',
    description: 'Charcoal-grilled meats and kebabs.',
    area: 'Farwaniya',
  },
  {
    name: 'Golden Bakery',
    category: 'Bakery',
    description: 'Artisan bread and morning pastries.',
    area: 'Jahra',
  },
  {
    name: 'Fresh Greens',
    category: 'Salads',
    description: 'Build-your-own salads and healthy bowls.',
    area: 'Sabah Al Salem',
  },
  {
    name: 'Sub Station',
    category: 'Sandwiches',
    description: 'Stacked subs and toasted sandwiches.',
    area: 'Mahboula',
  },
  {
    name: 'Sunrise Diner',
    category: 'Breakfast',
    description: 'All-day breakfast and pancakes.',
    area: 'Salmiya',
  },
  {
    name: 'Scoops',
    category: 'Ice Cream',
    description: 'Handcrafted gelato and sundaes.',
    area: 'Hawally',
  },
  {
    name: 'Juice Junction',
    category: 'Juices & Smoothies',
    description: 'Cold-pressed juices and smoothies.',
    area: 'Kuwait City',
  },
  {
    name: 'Pasta Bella',
    category: 'Pasta',
    description: 'Homemade pasta and Italian classics.',
    area: 'Jabriya',
  },
  {
    name: 'Taco Fiesta',
    category: 'Tacos',
    description: 'Street-style tacos and burritos.',
    area: 'Mangaf',
  },
  {
    name: 'Prime Cuts',
    category: 'Steakhouse',
    description: 'Premium steaks cooked to order.',
    area: 'Kuwait City',
  },
  {
    name: 'Green Leaf',
    category: 'Vegan',
    description: 'Plant-based comfort food.',
    area: 'Salmiya',
  },
  {
    name: 'Shawarma House',
    category: 'Shawarma',
    description: 'Classic chicken and beef shawarma.',
    area: 'Farwaniya',
  },
];

const PASSWORD = 'Password123!';
const COUNTRY_CODE = '+965';

const slugEmail = (name: string) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z]+/g, '.')
    .replace(/(^\.|\.$)/g, '')}@example.com`;

const operatingHours = [
  { day: DayOfWeek.MONDAY, openingTime: '09:00', closingTime: '22:00' },
  { day: DayOfWeek.TUESDAY, openingTime: '09:00', closingTime: '22:00' },
  { day: DayOfWeek.WEDNESDAY, openingTime: '09:00', closingTime: '22:00' },
  { day: DayOfWeek.THURSDAY, openingTime: '09:00', closingTime: '23:00' },
  { day: DayOfWeek.FRIDAY, openingTime: '12:00', closingTime: '23:00' },
  { day: DayOfWeek.SATURDAY, openingTime: '10:00', closingTime: '23:00' },
];

const REJECTION_REASONS = [
  'Commercial license document is unclear.',
  'Civil ID does not match the registered owner.',
  'Incomplete business registration details.',
];

function buildRestaurant(
  ownerId: Types.ObjectId,
  index: number,
  categoryByTitle: Map<string, Types.ObjectId>,
) {
  const store = STORES[index];

  // Deterministic approval spread: ~pending / rejected / approved.
  const approvalStatus =
    index % 5 === 0
      ? RestaurantApprovalStatus.PENDING
      : index % 5 === 4
        ? RestaurantApprovalStatus.REJECTED
        : RestaurantApprovalStatus.APPROVED;

  const isApproved = approvalStatus === RestaurantApprovalStatus.APPROVED;
  const status =
    index % 7 === 0 ? RestaurantStatus.INACTIVE : RestaurantStatus.ACTIVE;
  const phone = `2${String(2000000 + index).padStart(7, '0')}`;

  return {
    ownerId,
    restaurantLogoUrl: logoImg(store.name),
    storeName: store.name,
    storeDescription: store.description,
    categoryId: categoryByTitle.get(store.category)!,
    phoneNumber: phone,
    countryCode: COUNTRY_CODE,
    email: `${store.name.toLowerCase().replace(/[^a-z]+/g, '')}@restaurants.cup`,
    locationUrl: 'https://maps.google.com/?q=29.3759,47.9774',
    address: `Block ${(index % 12) + 1}, Street ${(index % 9) + 1}, ${store.area}, Kuwait`,
    operatingHours,
    civilId: String(287010100000 + index),
    civilIdDocument: docImg('Civil ID'),
    commercialLicense: `CL-2024-${1000 + index}`,
    commercialLicenseDocument: docImg('Commercial License'),
    businessRegistrationNumber: `BR-2024-${2000 + index}`,
    businessRegistrationNumberDocument: docImg('Business Registration'),
    isApproved,
    approvalStatus,
    rejectionReason:
      approvalStatus === RestaurantApprovalStatus.REJECTED
        ? REJECTION_REASONS[index % REJECTION_REASONS.length]
        : undefined,
    status,
  };
}

function buildOffers(
  restaurantId: Types.ObjectId,
  storeName: string,
  index: number,
) {
  const count = (index % 3) + 1; // 1..3 offers
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  return Array.from({ length: count }, (_, j) => {
    const seed = index + j;
    const isFree = seed % 4 === 0;
    const discountOptions = [10, 15, 20, 25, 30, 50];

    return {
      restaurantId,
      title: isFree
        ? `Free item at ${storeName}`
        : `${discountOptions[seed % 6]}% off at ${storeName}`,
      description: 'Limited-time offer for dine-in and takeaway customers.',
      images: [offerImg(`Offer ${j + 1}`)],
      isFree,
      discount: isFree ? null : discountOptions[seed % 6],
      startDate: new Date(now - 5 * day),
      endDate: new Date(now + 30 * day),
      happyHour: { startTime: '16:00', endTime: '18:00' },
      location: STORES[index].area,
      status: seed % 5 === 0 ? OfferStatus.INACTIVE : OfferStatus.ACTIVE,
    };
  });
}

const BANNERS = [
  {
    title: 'Ramadan Specials',
    description: 'Exclusive iftar deals from your favourite restaurants.',
    imageUrl: bannerImg('Ramadan Specials'),
    targetUrl: 'https://app.cup.com/offers',
    isActive: true,
  },
  {
    title: 'New Restaurants',
    description: 'Discover the latest spots added this week.',
    imageUrl: bannerImg('New Restaurants'),
    targetUrl: 'https://app.cup.com/new',
    isActive: true,
  },
  {
    title: 'Weekend Treats',
    description: 'Up to 50% off on weekend orders.',
    imageUrl: bannerImg('Weekend Treats'),
    targetUrl: 'https://app.cup.com/weekend',
    isActive: true,
  },
];

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const categoryModel = app.get<Model<CategoryDocument>>(
      getModelToken(CategoryDocument.name),
    );
    const userModel = app.get<Model<UserDocument>>(
      getModelToken(UserDocument.name),
    );
    const restaurantModel = app.get<Model<RestaurantDocument>>(
      getModelToken(RestaurantDocument.name),
    );
    const offerModel = app.get<Model<OfferDocument>>(
      getModelToken(OfferDocument.name),
    );
    const favoriteModel = app.get<Model<FavoriteDocument>>(
      getModelToken(FavoriteDocument.name),
    );
    const bannerModel = app.get<Model<BannerDocument>>(
      getModelToken(BannerDocument.name),
    );
    const campaignModel = app.get<Model<ContactCampaignDocument>>(
      getModelToken(ContactCampaignDocument.name),
    );
    const bcrypt = app.get(BcryptService);

    // 1) WIPE (admins are intentionally preserved)
    await Promise.all([
      categoryModel.deleteMany({}),
      userModel.deleteMany({}),
      restaurantModel.deleteMany({}),
      offerModel.deleteMany({}),
      favoriteModel.deleteMany({}),
      bannerModel.deleteMany({}),
      campaignModel.deleteMany({}),
    ]);
    console.log('Cleared seeded collections');

    // 2) Categories
    const categories = await categoryModel.insertMany(
      CATEGORIES.map((title) => ({ title, logoUrl: categoryImg(title) })),
    );
    const categoryByTitle = new Map<string, Types.ObjectId>(
      categories.map((c) => [c.title, c._id]),
    );

    // 3) Users (variety for status/verified filters)
    const passwordHash = await bcrypt.hash(PASSWORD);
    const users = await userModel.insertMany(
      USER_NAMES.map((fullName, i) => ({
        fullName,
        email: slugEmail(fullName),
        phoneNo: `5${String(1000000 + i).padStart(7, '0')}`,
        countryCode: COUNTRY_CODE,
        password: passwordHash,
        isVerified: ![6, 12, 16].includes(i),
        isActive: ![3, 9, 15].includes(i),
        notificationsEnabled: i % 5 !== 0,
        profilePicture: avatarImg(fullName),
      })),
    );

    // 4) Restaurants — one per user (ownerId is unique)
    const restaurants = await restaurantModel.insertMany(
      users.map((user, i) => buildRestaurant(user._id, i, categoryByTitle)),
    );

    // 5) Offers — 1..3 per restaurant
    const offerData = restaurants.flatMap((r, i) =>
      buildOffers(r._id, r.storeName, i),
    );
    const offers = await offerModel.insertMany(offerData);

    // 6) Banners — exactly 3 (the max active)
    const banners = await bannerModel.insertMany(BANNERS);

    console.log(
      `Seed complete → ${categories.length} categories, ${users.length} users, ` +
        `${restaurants.length} restaurants, ${offers.length} offers, ${banners.length} banners`,
    );
    console.log(`Test user password (all users): ${PASSWORD}`);
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
