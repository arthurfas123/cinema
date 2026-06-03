import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { IngressoService } from './ingresso.service';
import { CreateIngressoDto } from './dto/create-ingresso.dto';

@ApiTags('ingresso')
@Controller('ingresso')
export class IngressoController {
  constructor(private readonly ingressoService: IngressoService) {}

  @Post()
  @ApiOperation({ summary: 'Criar ingresso (valida capacidade)' })
  @ApiResponse({ status: 400, description: 'Sessão lotada' })
  create(@Body() dto: CreateIngressoDto) {
    return this.ingressoService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar ingressos (opcionalmente por sessão)' })
  @ApiQuery({ name: 'sessaoId', required: false, type: Number })
  findAll(@Query('sessaoId') sessaoId?: string) {
    return this.ingressoService.findAll(sessaoId ? +sessaoId : undefined);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar ingresso por ID' })
  findOne(@Param('id') id: string) {
    return this.ingressoService.findOne(+id);
  }
}