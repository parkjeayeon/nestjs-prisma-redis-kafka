import { Module } from '@nestjs/common';
import { RedisModule as NestRedisModule } from '@nestjs-modules/ioredis';
import { ConfigService } from '@nestjs/config';

/**
 * Redis 전역 연결 모듈
 *
 * [역할]
 * 앱 전체에서 공유할 ioredis 클라이언트를 하나 생성해 DI 컨테이너에 등록한다.
 * 이 모듈을 AppModule에 import 하면, 어디서든 @InjectRedis()로 같은 연결을 주입받을 수 있다.
 */
@Module({
  imports: [
    // forRootAsync: 연결 설정을 "비동기/동적"으로 만든다.
    // 접속 URL 같은 값을 코드에 하드코딩하지 않고 ConfigService(환경변수)에서 읽어오기 위함.
    NestRedisModule.forRootAsync({
      // useFactory에서 사용할 의존성을 주입받겠다고 선언.
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // 'single': 단일 Redis 서버에 접속(클러스터/센티넬이 아님). 현재 docker-compose의 redis 1대 구성과 일치.
        type: 'single',
        // getOrThrow: REDIS_URL이 없으면 예외를 던져 앱 부팅 단계에서 바로 실패시킨다.
        // (잘못된 설정으로 런타임에 조용히 죽는 것보다, 시작 시 명확히 터지는 편이 안전)
        url: config.getOrThrow<string>('REDIS_URL'),
      }),
    }),
  ],
})
export class RedisModule {}
