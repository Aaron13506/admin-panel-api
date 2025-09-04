import { Module } from '@nestjs/common';
import { CountryController } from './countries.controller';
import { CountriesService } from './countries.service';

@Module({
  controllers: [CountryController],
  providers: [CountriesService],
  exports: [CountryModule],
})
export class CountryModule {}
