import { IsString, IsUrl } from 'class-validator';

export class GeneratePostDto {
  @IsString()
  @IsUrl()
  url: string;
}
