import { Type } from 'class-transformer';
import { Equals, IsIn, IsISO8601, IsNotEmpty, IsNumber, IsString, IsUUID, Min, ValidateIf, ValidateNested } from 'class-validator';

export const TIPOS = [
  'compra.realizada',
  'licencia.revocada',
  'partida.iniciada',
  'partida.terminada',
  'logro.desbloqueado'
] as const;
export type TipoEvento = (typeof TIPOS)[number];

export class DatosCompraRealizadaDto {
  @IsString()
  @IsNotEmpty()
  licenciaId!: string;

  @IsISO8601({ strict: true })
  adquiridaEn!: string;

  @IsNumber()
  @Min(0)
  precioBaseClp!: number;

  @IsNumber()
  @Min(0)
  descuentoPct!: number;

  @IsNumber()
  @Min(0)
  precioPagadoClp!: number;
}

export class DatosLicensiaRevocadaDto {
  @IsString()
  @IsNotEmpty()
  licenciaId!: string;

  @IsString()
  @IsNotEmpty()
  revocadaPor!: string;

  @IsString()
  motivo!: string;
}

const DATOS_POR_TIPO: Record<TipoEvento, new () => object> = {
  'compra.realizada': DatosCompraRealizadaDto,
  'licencia.revocada': DatosLicensiaRevocadaDto,
  'partida.iniciada': Object,
  'partida.terminada': Object,
  'logro.desbloqueado': Object,
};

/**
 * El sobre de todo evento. `juegoId` viaja como string, igual que el resto de los eventos del sistema.
 */
export class EventoDto {
  @IsUUID()
  eventoId!: string;

  @IsIn(TIPOS)
  tipo!: TipoEvento;

  @Equals(1, { message: 'version tiene que ser 1' })
  version!: number;

  @IsISO8601({ strict: true })
  emitidoEn!: string;

  @IsString()
  @IsNotEmpty()
  juegoId!: string;

  @IsString()
  @IsNotEmpty()
  usuarioSub!: string;

  @ValidateIf((e: EventoDto) => TIPOS.includes(e.tipo))
  @ValidateNested()
  @Type((opciones) => DATOS_POR_TIPO[opciones?.object?.tipo as TipoEvento] ?? Object)
  datos!: object;
}
