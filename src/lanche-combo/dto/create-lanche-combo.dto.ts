import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty, Min } from 'class-validator';

export class CreateLancheComboDto {
  @ApiProperty({ example: 'Combo Família' })
  @IsString() @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'Pipoca grande + 2 refrigerantes' })
  @IsString() @IsNotEmpty()
  descricao: string;

  @ApiProperty({ example: 45.00 })
  @IsNumber() @Min(0)
  valorUnitario: number;
}