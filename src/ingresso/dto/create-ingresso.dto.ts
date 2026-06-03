import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsString, IsNumber, IsIn, IsOptional } from 'class-validator';

export class CreateIngressoDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  sessaoId: number;

  @ApiProperty({ example: 'Inteira', enum: ['Inteira', 'Meia'] })
  @IsString() @IsIn(['Inteira', 'Meia'])
  tipo: string;

  @ApiProperty({ example: 25.00 })
  @IsNumber()
  valorPago: number;

  @ApiPropertyOptional({ example: 'A5', description: 'Identificação do assento' })
  @IsOptional() @IsString()
  assento?: string;
}