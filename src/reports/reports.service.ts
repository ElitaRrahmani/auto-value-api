import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Report } from './report.entity';
import { CreateReportDto } from './dtos/create-report.dto';
import { GetEstimateDto } from './dtos/get-estimate.dto';
import { User } from '../users/user.entity';

@Injectable()
export class ReportsService {
  constructor(@InjectRepository(Report) private repo: Repository<Report>) {}

  create(reportDto: CreateReportDto, user: User) {
    const report = this.repo.create(reportDto);

    report.user = user;

    return this.repo.save(report);
  }

  async changeApproval(id: string, approved: boolean) {
    const report = await this.repo.findOne({
      where: {
        id: parseInt(id),
      },
      relations: ['user'],
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    report.approved = approved;

    return this.repo.save(report);
  }

  findAllReports() {
    return this.repo.find({
      relations: ['user'],
      order: {
        id: 'DESC',
      },
    });
  }

  private calculateYearBasedEstimate(year: number) {
    const baseYear = 1985;
    const basePrice = 15000;
    const increaseEveryYears = 5;
    const increaseAmount = 3000;

    if (year <= baseYear) {
      return basePrice;
    }

    const blocksAfterBase = Math.ceil((year - baseYear) / increaseEveryYears);

    return basePrice + blocksAfterBase * increaseAmount;
  }

  private calculateMileageDiscount(mileage: number) {
    const freeMileageLimit = 50000;
    const mileageBlock = 10000;
    const discountPerBlock = 400;

    if (mileage <= freeMileageLimit) {
      return 0;
    }

    const extraMileage = mileage - freeMileageLimit;
    const blocks = Math.floor(extraMileage / mileageBlock);

    return blocks * discountPerBlock;
  }

  private applyMileageDiscount(price: number, mileage: number) {
    const discount = this.calculateMileageDiscount(mileage);
    const finalPrice = price - discount;

    return Math.max(finalPrice, 0);
  }

  async createEstimate({ make, model, lng, lat, year, mileage }: GetEstimateDto) {
    const result = await this.repo
      .createQueryBuilder()
      .select('AVG(price)', 'price')
      .where('make = :make', { make })
      .andWhere('model = :model', { model })
      .andWhere('lng - :lng BETWEEN -5 AND 5', { lng })
      .andWhere('lat - :lat BETWEEN -5 AND 5', { lat })
      .andWhere('year - :year BETWEEN -3 AND 3', { year })
      .andWhere('approved = :approved', { approved: true })
      .orderBy('ABS(mileage - :mileage)', 'DESC')
      .setParameters({ mileage })
      .limit(3)
      .getRawOne();

    if (result && result.price) {
      const databasePrice = Number(result.price);
      const finalPrice = this.applyMileageDiscount(databasePrice, mileage);

      return {
        price: finalPrice,
        source: 'database',
      };
    }

    const yearPrice = this.calculateYearBasedEstimate(year);
    const finalPrice = this.applyMileageDiscount(yearPrice, mileage);

    return {
      price: finalPrice,
      source: 'year_formula',
    };
  }
}
