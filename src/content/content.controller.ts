import { Controller, Post, Body } from '@nestjs/common';
import { GeneratePostDto } from './dto/generate-post.dto';
import { ContentService } from './content.service';

@Controller('api')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Post('generate-post')
  async generatePost(@Body() generatePostDto: GeneratePostDto) {
    // Chama o service para processar a geração de conteúdo
    return this.contentService.generatePost(generatePostDto);
  }

}
