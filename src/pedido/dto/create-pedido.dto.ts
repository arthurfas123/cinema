import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsArray,
  IsNumber,
  IsString,
  IsIn,
  IsOptional,
  Min,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';

export class IngressoPedidoDto {
  @ApiProperty({ example: 'Inteira', enum: ['Inteira', 'Meia'] })
  @IsString()
  @IsIn(['Inteira', 'Meia'])
  tipo: string;

  @ApiProperty({ example: 30 })
  @IsNumber()
  valorPago: number;

  @ApiPropertyOptional({ example: 'A5', description: 'Identificação do assento' })
  @IsOptional()
  @IsString()
  assento?: string;
}

export class CreatePedidoDto {
  @ApiProperty({ example: 1, description: 'Sessão escolhida' })
  @IsInt()
  sessaoId: number;

  @ApiProperty({ type: [IngressoPedidoDto], description: 'Assentos/ingressos da compra' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => IngressoPedidoDto)
  ingressos: IngressoPedidoDto[];

  @ApiProperty({ example: [1, 2], description: 'IDs de lanches/combos (opcional)' })
  @IsArray()
  @IsOptional()
  lancheIds?: number[];

  @ApiPropertyOptional({ example: 2, description: 'Quantidade (default = nº de ingressos)' })
  @IsOptional()
  @IsInt()
  @Min(1)
  qtMesa?: number;
}
