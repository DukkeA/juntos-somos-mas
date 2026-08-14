import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
  type CreateAnnouncementInput,
  type UpdateAnnouncementInput,
} from '@juntos/shared';
import type { AuthenticatedRequest } from '../auth/auth-user';
import { Public } from '../auth/public.decorator';
import { Roles } from '../auth/roles.decorator';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { AnnouncementsService } from './announcements.service';

@ApiTags('announcements')
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcements: AnnouncementsService) {}

  @Public()
  @Get()
  list() {
    return this.announcements.listActive();
  }

  @ApiBearerAuth()
  @Roles('MODERATOR', 'ADMIN')
  @Get('manage')
  manage() {
    return this.announcements.listManaged();
  }

  @ApiBearerAuth()
  @Roles('MODERATOR', 'ADMIN')
  @Post()
  create(
    @Body(new ZodValidationPipe(createAnnouncementSchema))
    input: CreateAnnouncementInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.announcements.create(input, request.user!);
  }

  @ApiBearerAuth()
  @Roles('MODERATOR', 'ADMIN')
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateAnnouncementSchema))
    input: UpdateAnnouncementInput,
  ) {
    return this.announcements.update(id, input);
  }

  @ApiBearerAuth()
  @Roles('MODERATOR', 'ADMIN')
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.announcements.remove(id);
  }

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @Roles('MODERATOR', 'ADMIN')
  @Post(':id/image')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('altText') altText: string,
    @Body('isSensitive') isSensitive: string,
  ) {
    return this.announcements.uploadImage(
      id,
      file,
      altText ?? '',
      isSensitive === 'true',
    );
  }

  @ApiBearerAuth()
  @Roles('MODERATOR', 'ADMIN')
  @Delete(':id/image')
  removeImage(@Param('id', ParseUUIDPipe) id: string) {
    return this.announcements.removeImage(id);
  }
}
