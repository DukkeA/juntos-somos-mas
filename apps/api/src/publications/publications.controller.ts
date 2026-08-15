import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import {
  abuseReportInputSchema,
  communityNoteInputSchema,
  communitySignalInputSchema,
  createPublicationSchema,
  mapPublicationFiltersSchema,
  publicationFiltersSchema,
  resolveGoogleMapsLinkSchema,
  updatePublicationSchema,
  type AbuseReportInput,
  type CommunityNoteInput,
  type CommunitySignalInput,
  type CreatePublicationInput,
  type MapPublicationFilters,
  type PublicationFilters,
  type ResolveGoogleMapsLinkInput,
  type UpdatePublicationInput,
} from '@juntos/shared';
import type { AuthenticatedRequest } from '../auth/auth-user';
import { Public } from '../auth/public.decorator';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { PublicationsService } from './publications.service';

@ApiTags('publications')
@Controller('publications')
export class PublicationsController {
  constructor(private readonly publications: PublicationsService) {}

  @Public()
  @Get()
  list(
    @Query(new ZodValidationPipe(publicationFiltersSchema))
    filters: PublicationFilters,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.list(filters, Boolean(request.user));
  }

  @ApiBearerAuth()
  @Get('me')
  mine(@Req() request: AuthenticatedRequest) {
    return this.publications.myPublications(request.user!);
  }

  @Public()
  @Get('map')
  map(
    @Query(new ZodValidationPipe(mapPublicationFiltersSchema))
    filters: MapPublicationFilters,
  ) {
    return this.publications.map(filters);
  }

  @ApiBearerAuth()
  @Post('location/resolve')
  resolveLocationLink(
    @Body(new ZodValidationPipe(resolveGoogleMapsLinkSchema))
    input: ResolveGoogleMapsLinkInput,
  ) {
    return this.publications.resolveLocationLink(input.url);
  }

  @Public()
  @Get(':id')
  detail(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.findOne(id, Boolean(request.user));
  }

  @ApiBearerAuth()
  @Post()
  create(
    @Body(new ZodValidationPipe(createPublicationSchema))
    input: CreatePublicationInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.create(input, request.user!);
  }

  @ApiBearerAuth()
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updatePublicationSchema))
    input: UpdatePublicationInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.update(id, input, request.user!);
  }

  @ApiBearerAuth()
  @Delete(':id')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.remove(id, request.user!);
  }

  @ApiBearerAuth()
  @Post(':id/resolve')
  resolve(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.changeLifecycle(id, 'RESOLVED', request.user!);
  }

  @ApiBearerAuth()
  @Post(':id/archive')
  archive(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.changeLifecycle(id, 'ARCHIVED', request.user!);
  }

  @ApiBearerAuth()
  @Get(':id/contact')
  contact(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.contact(id, request.user!);
  }

  @ApiBearerAuth()
  @Put(':id/signal/me')
  setSignal(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(communitySignalInputSchema))
    input: CommunitySignalInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.setSignal(id, input, request.user!);
  }

  @ApiBearerAuth()
  @Delete(':id/signal/me')
  removeSignal(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.removeSignal(id, request.user!);
  }

  @Public()
  @Get(':id/notes')
  notes(@Param('id', ParseUUIDPipe) id: string) {
    return this.publications.notes(id);
  }

  @ApiBearerAuth()
  @Post(':id/notes')
  createNote(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(communityNoteInputSchema))
    input: CommunityNoteInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.createNote(id, input, request.user!);
  }

  @ApiBearerAuth()
  @Delete(':id/notes/:noteId')
  removeNote(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('noteId', ParseUUIDPipe) noteId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.removeNote(id, noteId, request.user!);
  }

  @ApiBearerAuth()
  @Post(':id/reports')
  report(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(abuseReportInputSchema))
    input: AbuseReportInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.report(id, input, request.user!);
  }

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @Post(':id/media')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  upload(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('altText') altText: string,
    @Body('isSensitive') isSensitive: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.uploadMedia(
      id,
      file,
      altText ?? '',
      isSensitive === 'true',
      request.user!,
    );
  }

  @ApiBearerAuth()
  @Delete(':id/media/:mediaId')
  removeMedia(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.removeMedia(id, mediaId, request.user!);
  }
}
