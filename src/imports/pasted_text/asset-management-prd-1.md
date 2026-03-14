Asset Management SaaS
Product Requirements Document (PRD)
1. Product Overview
1.1 Product Name

AssetFlow (working title)

1.2 Objective

기업 내부 자산(물리/디지털)을 등록, 추적, 관리, 순환하고
관련 요청을 티켓 시스템으로 처리할 수 있는 멀티 테넌트 SaaS 플랫폼을 제공한다.

1.3 Key Goals

조직별 자산 관리 통합

자산 책임자 및 순환 이력 관리

자산 관련 요청(ticket workflow) 처리

자산 상태 및 비용에 대한 시각적 인사이트 제공

Multi-tenant SaaS 구조

2. Tech Stack
Frontend

Next.js (App Router)

TypeScript

TailwindCSS

TanStack Query

Zod (validation)

Backend

Next.js Route Handlers

Zod (schema validation)

ORM: Prisma (추천)

Database: PostgreSQL

Infrastructure

Vercel / AWS

Object Storage (QR 라벨 이미지)

3. Core Domain Model
3.1 Company (Tenant)
Company
- id
- name
- createdAt
3.2 User
User
- id
- email
- name
- companyId
- role (SUPER_ADMIN | ADMIN | MEMBER)
- createdAt
3.3 Organization (optional but recommended)
Organization
- id
- companyId
- name

매니저 권한 범위 설정에 사용

3.4 Asset
Asset
- id
- companyId
- name
- description
- categoryId
- type (PHYSICAL | DIGITAL)
- purchaseDate
- purchaseCost
- depreciationMethod
- expiryDate
- renewalDate
- qrCodeUrl
- createdAt
3.5 Asset Category
AssetCategory
- id
- companyId
- name
- type (PHYSICAL | DIGITAL)

예:

사무용품

가전

도메인

SW 구독

3.6 Asset Assignment (핵심)

자산 순환 관리

AssetAssignment
- id
- assetId
- userId
- assignedAt
- returnedAt

이 구조로 히스토리 저장

3.7 Ticket
Ticket
- id
- companyId
- assetId
- requesterId
- assigneeId
- title
- description
- status (OPEN | IN_PROGRESS | CLOSED)
- createdAt
- updatedAt
3.8 Ticket Activity
TicketActivity
- id
- ticketId
- userId
- action
- createdAt

예

상태 변경

코멘트

담당자 변경

4. Core Features
4.1 Asset Management
기능
자산 등록

필드

이름

카테고리

유형

구매일

구매가

설명

자산 할당

자산 → 사람 매칭

assign asset → user

새 assignment 생성

기존 assignment

returnedAt = now
자산 순환

예

Laptop A
→ Kim
→ Park
→ Lee

Assignment history 유지

감가상각

기본 지원

Straight line

계산

annual depreciation = cost / useful life

대시보드에 반영

만료/갱신 관리

대상

도메인

SaaS subscription

필드

expiryDate
renewalDate

대시보드 알림

QR 코드 생성

각 자산 생성 시

/asset/[id]

QR 생성

QR 스캔 시

자산 상세 페이지
라벨 인쇄

PDF 생성

QR + Asset name
4.2 Dashboard

목표

자산 상태 빠르게 파악

주요 위젯
총 자산 수
총 자산
유형별 자산
카테고리별 분포

Pie chart

사용자별 자산

bar chart

만료 예정 자산
30일 이내
티켓 상태
OPEN
IN_PROGRESS
CLOSED
4.3 Ticket System

자산 관련 요청 처리

예

고장

교체

반환 요청

구매 요청

티켓 생성

필드

assetId
title
description
티켓 상태
OPEN
IN_PROGRESS
CLOSED
티켓 흐름
Member → Ticket 생성
Manager → 처리
Admin → 관리
자동 연결

티켓 생성 시

assetId
requesterId

자동 기록

4.4 Permission System
3단계 권한
Admin

권한

모든 CRUD

사용자 관리

회사 설정

Manager

권한

지정된 카테고리 관리

자산 CRUD

티켓 처리

Member

권한

본인 자산 조회

티켓 생성

5. Multi-Tenancy

회사별 데이터 분리

모든 테이블

companyId

필수

Company 구조
Company
 └ Users
 └ Assets
 └ Tickets
Super Admin

회사당

1명
6. User Onboarding
이메일 초대

Flow

Admin
 → invite email
 → signup
 → join company
Invite 테이블
Invite
- id
- companyId
- email
- role
- token
- expiresAt
7. API Design (Next.js App Router)

예시

Asset API
POST   /api/assets
GET    /api/assets
GET    /api/assets/[id]
PATCH  /api/assets/[id]
DELETE /api/assets/[id]
Assignment
POST /api/assets/[id]/assign
GET  /api/assets/[id]/history
Ticket
POST /api/tickets
GET  /api/tickets
PATCH /api/tickets/[id]
Invite
POST /api/invites
POST /api/invites/accept
8. Zod Validation Example
Asset Schema
import { z } from "zod"

export const assetSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  categoryId: z.string(),
  type: z.enum(["PHYSICAL", "DIGITAL"]),
  purchaseDate: z.date().optional(),
  purchaseCost: z.number().optional(),
  expiryDate: z.date().optional(),
  renewalDate: z.date().optional()
})
Ticket Schema
export const ticketSchema = z.object({
  assetId: z.string(),
  title: z.string().min(3),
  description: z.string().min(5)
})
9. Core User Flows
Asset 등록
Admin
 → Asset Create
 → QR 생성
Asset 할당
Manager
 → Assign user
 → Assignment 기록
Asset 요청
Member
 → Ticket 생성
 → Manager 처리
QR Scan
Scan QR
 → Asset Detail Page
 → 상태 확인
10. Future Enhancements

모바일 앱

Slack / Teams integration

자동 갱신 알림

자산 감사(audit)

RFID 지원

재고 관리

11. Key Metrics

회사당 자산 수

자산 활용률

평균 티켓 처리 시간

만료 자산 비율