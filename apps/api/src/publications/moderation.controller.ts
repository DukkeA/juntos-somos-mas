import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth-user';
import { Roles } from '../auth/roles.decorator';
import { PublicationsService } from './publications.service';

@ApiTags('moderation')
@ApiBearerAuth()
@Roles('MODERATOR', 'ADMIN')
@Controller('moderation')
export class ModerationController {
  constructor(private readonly publications: PublicationsService) {}

  @Get('queue')
  queue() {
    return this.publications.moderationQueue();
  }

  @Get('publications/:id/history')
  history(@Param('id', ParseUUIDPipe) id: string) {
    return this.publications.moderationHistory(id);
  }

  @Post('publications/:id/hide')
  hide(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.moderate(id, 'HIDE', reason, request.user!);
  }

  @Post('publications/:id/restore')
  restore(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.moderate(id, 'RESTORE', reason, request.user!);
  }

  @Post('publications/:id/archive')
  archive(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.moderate(id, 'ARCHIVE', reason, request.user!);
  }

  @Post('publications/:id/duplicate')
  duplicate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason: string; canonicalPublicationId: string },
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publications.moderate(
      id,
      'MARK_DUPLICATE',
      body.reason,
      request.user!,
      body.canonicalPublicationId,
    );
  }
}
