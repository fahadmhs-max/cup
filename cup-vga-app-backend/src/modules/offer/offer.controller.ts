import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Public } from '../auth/decorators';
import { UserDocument } from '../user/models/user.schema';
import { OfferService } from './offer.service';
import {
  CreateOfferDto,
  DiscoverOffersDto,
  FilterOfferDto,
  UpdateOfferDto,
} from './dto';

@ApiTags('Offers')
@ApiBearerAuth()
@Controller({ path: 'offers', version: '1' })
export class OfferController {
  constructor(private readonly offerService: OfferService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: "Create an offer for the current user's restaurant.",
  })
  create(@CurrentUser() user: UserDocument, @Body() dto: CreateOfferDto) {
    return this.offerService.createForOwner(user._id, dto);
  }

  @Get()
  @ApiOperation({
    summary: "List the current user's offers (paginated, filter by status).",
  })
  findAll(@CurrentUser() user: UserDocument, @Query() filter: FilterOfferDto) {
    return this.offerService.findAllForOwner(user._id, filter);
  }

  @Public()
  @Get('discover')
  @ApiOperation({
    summary:
      'Public home-map / customer feed of live offers (search, category, nearby).',
  })
  discover(@Query() query: DiscoverOffersDto) {
    return this.offerService.discover(query);
  }

  @Get(':id')
  @ApiOperation({ summary: "Get one of the current user's offers by id." })
  findOne(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.offerService.findOneForOwner(user._id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: "Update one of the current user's offers by id." })
  update(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Body() dto: UpdateOfferDto,
  ) {
    return this.offerService.updateForOwner(user._id, id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Toggle an offer active/inactive.' })
  toggleStatus(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.offerService.toggleStatusForOwner(user._id, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete one of the current user's offers by id." })
  remove(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.offerService.removeForOwner(user._id, id);
  }
}
