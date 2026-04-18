import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('analytics')
@ApiBearerAuth('access-token')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get role-specific dashboard statistics' })
  getDashboard(@CurrentUser() user: any) {
    return this.analyticsService.getDashboardStats(user);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get order trends over time' })
  getTrends(
    @Query('days') days?: number,
    @Query('clinicId') clinicId?: string,
    @Query('vendorId') vendorId?: string,
  ) {
    return this.analyticsService.getOrderTrends(days || 30, clinicId, vendorId);
  }
}
