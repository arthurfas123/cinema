import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GeneroService } from './genero.service';
import { CreateGeneroDto } from './dto/create-genero.dto';
import { UpdateGeneroDto } from './dto/update-genero.dto';

@ApiTags('genero')
@Controller('genero')
export class GeneroController {
  constructor(private readonly generoService: GeneroService) {}

  @Post()
  @ApiOperation({ summary: 'Criar gênero' })
  create(@Body() dto: CreateGeneroDto) {
    return this.generoService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar gêneros' })
  findAll() {
    return this.generoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar gênero por ID' })
  findOne(@Param('id') id: string) {
    return this.generoService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar gênero' })
  update(@Param('id') id: string, @Body() dto: UpdateGeneroDto) {
    return this.generoService.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover gênero' })
  remove(@Param('id') id: string) {
    return this.generoService.remove(+id);
  }
}