import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators';
import { UserDocument } from '../user/models/user.schema';
import { FavoriteService } from './favorite.service';
import { AddFavoriteDto } from './dto';
import { PaginationDto } from '../../shared/dto';

@ApiTags('Favorites')
@ApiBearerAuth()
@Controller({ path: 'favorites', version: '1' })
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a restaurant to the current user favorites.' })
  add(@CurrentUser() user: UserDocument, @Body() dto: AddFavoriteDto) {
    return this.favoriteService.addForUser(user._id, dto.restaurantId);
  }

  @Get()
  @ApiOperation({
    summary: "List the current user's favorite restaurants (paginated).",
  })
  findAll(
    @CurrentUser() user: UserDocument,
    @Query() pagination: PaginationDto,
  ) {
    return this.favoriteService.findAllForUser(user._id, pagination);
  }

  @Delete(':restaurantId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Remove a restaurant from the current user favorites.',
  })
  remove(
    @CurrentUser() user: UserDocument,
    @Param('restaurantId') restaurantId: string,
  ) {
    return this.favoriteService.removeForUser(user._id, restaurantId);
  }
}
