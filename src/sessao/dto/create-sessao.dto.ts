import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, Min } from 'class-validator';

export class CreateSessaoDto {
  @ApiProperty({ example: '2026-07-20T19:00:00Z' })
  @IsDateString()
  horarioExibicao: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  filmeId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  salaId: number;

  @ApiProperty({ example: 25.00 })
  @IsNumber() @Min(0)
  valorIngresso: number;
}