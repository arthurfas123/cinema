import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsNotEmpty, IsOptional, Min } from 'class-validator';

export class CreateFilmeDto {
  @ApiProperty({ example: 'Oppenheimer' })
  @IsString() @IsNotEmpty()
  titulo: string;

  @ApiProperty({ example: 'Biografia do físico Oppenheimer', required: false })
  @IsString() @IsOptional()
  sinopse?: string;

  @ApiProperty({ example: '14 anos' })
  @IsString() @IsNotEmpty()
  classificacaoEtaria: string;

  @ApiProperty({ example: 180 })
  @IsInt() @Min(1)
  duracao: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  generoId: number;
}