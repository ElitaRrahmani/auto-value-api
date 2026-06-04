import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class ReportDto {
  @ApiProperty({
    example: 1,
    description: 'Report ID',
  })
  @Expose()
  id: number;

  @ApiProperty({
    example: 12000,
    description: 'Estimated car price',
  })
  @Expose()
  price: number;

  @ApiProperty({
    example: 'Toyota',
    description: 'Car manufacturer',
  })
  @Expose()
  make: string;

  @ApiProperty({
    example: 'Corolla',
    description: 'Car model',
  })
  @Expose()
  model: string;

  @ApiProperty({
    example: 2020,
    description: 'Year the car was made',
  })
  @Expose()
  year: number;

  @ApiProperty({
    example: 21.1655,
    description: 'Longitude of the car location',
  })
  @Expose()
  lng: number;

  @ApiProperty({
    example: 42.6629,
    description: 'Latitude of the car location',
  })
  @Expose()
  lat: number;

  @ApiProperty({
    example: 45000,
    description: 'Mileage of the car',
  })
  @Expose()
  mileage: number;

  @ApiProperty({
    example: true,
    description: 'Whether the report is approved',
  })
  @Expose()
  approved: boolean;

  @ApiProperty({
    example: 5,
    description: 'ID of the user who created the report',
  })
  @Transform(({ obj }) => obj.user?.id)
  @Expose()
  userId: number;
}
