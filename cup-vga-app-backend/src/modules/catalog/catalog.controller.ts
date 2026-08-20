import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { ListRestaurantsDto } from '../restaurant/dto';
import { CurrentUser, Public } from '../auth/decorators';
import { OptionalAccessTokenGuard } from '../auth/guards';
import { UserDocument } from '../user/models/user.schema';

@ApiTags('Restaurants')
@ApiBearerAuth()
@Public()
@UseGuards(OptionalAccessTokenGuard)
@Controller({ path: 'restaurants', version: '1' })
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('list')
  @ApiOperation({
    summary:
      'List live restaurants (search, category filter, pagination) for all users.',
  })
  list(@Query() query: ListRestaurantsDto, @CurrentUser() user?: UserDocument) {
    return this.catalogService.listRestaurants(query, user?._id);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a restaurant by id with its active offers.',
  })
  getDetails(@Param('id') id: string, @CurrentUser() user?: UserDocument) {
    return this.catalogService.getRestaurantDetails(id, user?._id);
  }
}
