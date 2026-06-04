import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsNumber,
  Min,
  Max,
  IsLongitude,
  IsLatitude,
} from 'class-validator';

export class GetEstimateDto {
  @ApiProperty({
    example: 'Toyota',
    description: 'Car manufacturer',
  })
  @IsString()
  make: string;

  @ApiProperty({
    example: 'Corolla',
    description: 'Car model',
  })
  @IsString()
  model: string;

  @ApiProperty({
    example: 2020,
    description: 'Year the car was made',
  })
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1930)
  @Max(2050)
  year: number;

  @ApiProperty({
    example: 45000,
    description: 'Mileage of the car',
  })
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(0)
  @Max(1000000)
  mileage: number;

  @ApiProperty({
    example: 21.1655,
    description: 'Longitude of the car location',
  })
  @Transform(({ value }) => parseFloat(value))
  @IsLongitude()
  lng: number;

  @ApiProperty({
    example: 42.6629,
    description: 'Latitude of the car location',
  })
  @Transform(({ value }) => parseFloat(value))
  @IsLatitude()
  lat: number;
}
