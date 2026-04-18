import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ClinicsModule } from './modules/clinics/clinics.module';
import { VendorsModule } from './modules/vendors/vendors.module';
import { PatientsModule } from './modules/patients/patients.module';
import { OrdersModule } from './modules/orders/orders.module';
import { InsuranceModule } from './modules/insurance/insurance.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { MessagesModule } from './modules/messages/messages.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditModule } from './modules/audit/audit.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { ShipmentsModule } from './modules/shipments/shipments.module';
import { SupportRequestsModule } from './modules/support-requests/support-requests.module';
import { LoggerMiddleware } from './common/middleware/logger.middleware';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Rate Limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('THROTTLE_TTL', 60) * 1000,
          limit: config.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
    }),

    // Task Scheduling
    ScheduleModule.forRoot(),

    // Core
    PrismaModule,

    // Feature Modules
    AuthModule,
    UsersModule,
    ClinicsModule,
    VendorsModule,
    PatientsModule,
    OrdersModule,
    InsuranceModule,
    DocumentsModule,
    MessagesModule,
    NotificationsModule,
    AuditModule,
    AnalyticsModule,
    InvoicesModule,
    ShipmentsModule,
    SupportRequestsModule,
  ],
  providers: [
    // Global rate limiting guard
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
