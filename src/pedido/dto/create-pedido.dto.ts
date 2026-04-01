import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsArray, Min } from 'class-validator';

export class CreatePedidoDto {
  @ApiProperty({ example: 2 })
  @IsInt() @Min(1)
  qtMesa: number;

  @ApiProperty({ example: [1, 2] })
  @IsArray()
  ingressoIds: number[];

  @ApiProperty({ example: [1] })
  @IsArray()
  lancheIds: number[];
}