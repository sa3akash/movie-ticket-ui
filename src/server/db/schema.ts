import { eq } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  uuid,
  uniqueIndex,
  pgEnum,
  decimal,
  boolean,
  jsonb,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";

// ============================================
// ENUMS
// ============================================
export const roleEnum = pgEnum("role", [
  "USER",
  "MANAGER",
  "ADMIN",
  "CHAIN_ADMIN",
  "SUPER_ADMIN",
]);
export const bookingStatusEnum = pgEnum("booking_status", [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "REFUNDED",
  "FAILED",
]);
export const seatTypeEnum = pgEnum("seat_type", [
  "STANDARD",
  "PREMIUM",
  "VIP",
  "RECLINER",
  "WHEELCHAIR",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "PENDING",
  "SUCCESS",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
]);
export const paymentMethodEnum = pgEnum("payment_method", [
  "CARD",
  "UPI",
  "NET_BANKING",
  "WALLET",
  "GIFT_CARD",
  "LOYALTY_POINTS",
]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "BOOKING_CONFIRMED",
  "PAYMENT_SUCCESS",
  "PAYMENT_FAILED",
  "SHOW_REMINDER",
  "OFFER",
  "CANCELLATION",
  "REFUND",
]);
export const showSeatStatusEnum = pgEnum("show_seat_status", [
  "AVAILABLE",
  "BLOCKED",
  "BOOKED",
  "MAINTENANCE",
]);
export const couponDiscountTypeEnum = pgEnum("coupon_discount_type", [
  "PERCENTAGE",
  "FIXED",
]);
export const userTierEnum = pgEnum("user_tier", [
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "DIAMOND",
]);
export const concessionCategoryEnum = pgEnum("concession_category", [
  "SNACKS",
  "BEVERAGES",
  "COMBO",
  "MEAL",
  "MERCHANDISE",
]);
export const waitlistStatusEnum = pgEnum("waitlist_status", [
  "ACTIVE",
  "NOTIFIED",
  "EXPIRED",
  "CANCELLED",
]);

// ============================================
// USERS & AUTHENTICATION
// ============================================
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    role: roleEnum("role").default("USER").notNull(),
    email: text("email").unique().notNull(),
    phone: text("phone").unique(),
    name: text("name").notNull(),
    emailVerified: timestamp("email_verified"),
    phoneVerified: timestamp("phone_verified"),
    image: text("image"),
    dateOfBirth: timestamp("date_of_birth"),
    loyaltyPoints: integer("loyalty_points").default(0),
    totalSpent: decimal("total_spent", { precision: 12, scale: 2 }).default(
      "0",
    ),
    lastLoginAt: timestamp("last_login_at"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    users_email_idx: index("users_email_idx").on(table.email),
    users_phone_idx: index("users_phone_idx").on(table.phone),
    users_role_idx: index("users_role_idx").on(table.role),
  }),
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => ({
    sessions_user_id_idx: index("sessions_user_id_idx").on(table.userId),
    sessions_token_idx: uniqueIndex("sessions_token_idx").on(table.token),
  }),
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at").notNull(),
  },
  (table) => ({
    accounts_user_id_idx: index("accounts_user_id_idx").on(table.userId),
    accounts_provider_idx: index("accounts_provider_idx").on(
      table.providerId,
      table.accountId,
    ),
  }),
);

export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    type: text("type").notNull(), // EMAIL_VERIFICATION, PHONE_VERIFICATION, PASSWORD_RESET
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    verifications_identifier_idx: index("verifications_identifier_idx").on(
      table.identifier,
      table.type,
    ),
  }),
);

// ============================================
// CINEMA CHAINS & THEATERS
// ============================================
export const cinemaChains = pgTable("cinema_chains", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
  logo: text("logo"),
  website: text("website"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const theaters = pgTable(
  "theaters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chainId: uuid("chain_id").references(() => cinemaChains.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    location: text("location").notNull(),
    latitude: decimal("latitude", { precision: 10, scale: 8 }),
    longitude: decimal("longitude", { precision: 11, scale: 8 }),
    address: text("address"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    pincode: text("pincode"),
    contactNumber: text("contact_number"),
    facilities: text("facilities").array(),
    parkingAvailable: boolean("parking_available").default(false),
    wheelchairAccessible: boolean("wheelchair_accessible").default(false),
    foodAllowed: boolean("food_allowed").default(true),
    images: text("images").array(),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    theaters_city_idx: index("theaters_city_idx").on(table.city),
    theaters_chain_idx: index("theaters_chain_idx").on(table.chainId),
    theaters_location_idx: index("theaters_location_idx").on(
      table.latitude,
      table.longitude,
    ),
    theaters_slug_chain_idx: uniqueIndex("theaters_slug_chain_idx").on(
      table.slug,
      table.chainId,
    ),
  }),
);

// ============================================
// SCREENS & SEATS
// ============================================
export const screens = pgTable(
  "screens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    theaterId: uuid("theater_id")
      .references(() => theaters.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    capacity: integer("capacity").notNull(),
    screenType: text("screen_type").default("STANDARD"), // STANDARD, IMAX, 4DX, DOLBY, etc.
    hasAtmos: boolean("has_atmos").default(false),
    has3d: boolean("has_3d").default(false),
    hasRecliner: boolean("has_recliner").default(false),
    layout: jsonb("layout"), // Store seat layout configuration
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    screens_theater_idx: index("screens_theater_idx").on(table.theaterId),
  }),
);

export const seats = pgTable(
  "seats",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    screenId: uuid("screen_id")
      .references(() => screens.id, { onDelete: "cascade" })
      .notNull(),
    row: text("row").notNull(),
    number: integer("number").notNull(),
    name: text("name"),
    type: seatTypeEnum("type").default("STANDARD").notNull(),
    capacity: integer("capacity").default(1).notNull(),
    x: decimal("x", { precision: 10, scale: 2 }).default("0").notNull(),
    y: decimal("y", { precision: 10, scale: 2 }).default("0").notNull(),
    isAccessible: boolean("is_accessible").default(false).notNull(),
    rotation: decimal("rotation", { precision: 5, scale: 2 })
      .default("0")
      .notNull(),
    sectionId: text("section_id"),
    gridRow: integer("grid_row").notNull().default(0),
    gridColumn: integer("grid_column").notNull().default(0),
    priceMultiplier: decimal("price_multiplier", {
      precision: 3,
      scale: 2,
    }).default("1.00"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    seats_screen_idx: index("seats_screen_idx").on(table.screenId),
    seats_screen_row_num_idx: uniqueIndex("seats_screen_row_num_idx").on(
      table.screenId,
      table.row,
      table.number,
    ),
    seats_type_idx: index("seats_type_idx").on(table.type),
  }),
);

// ============================================
// MOVIES & SHOWS
// ============================================
export const genres = pgTable("genres", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  slug: text("slug").unique().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const movies = pgTable(
  "movies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").unique().notNull(),
    description: text("description"),
    releaseDate: timestamp("release_date").notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    language: text("language").notNull(),
    format: text("format").array().default(["2D"]), // 2D, 3D, IMAX, etc.
    censorRating: text("censor_rating"), // U, UA, A, R
    posterUrl: text("poster_url"),
    backdropUrl: text("backdrop_url"),
    trailerUrl: text("trailer_url"),
    cast: jsonb("cast"), // [{name, role, image}]
    crew: jsonb("crew"), // [{name, role}]
    ratings: jsonb("ratings"), // IMDb, RottenTomatoes, etc.
    averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
    totalReviews: integer("total_reviews").default(0),
    isNowShowing: boolean("is_now_showing").default(false),
    isComingSoon: boolean("is_coming_soon").default(false),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    movies_title_idx: index("movies_title_idx").on(table.title),
    movies_release_date_idx: index("movies_release_date_idx").on(
      table.releaseDate,
    ),
    movies_now_showing_idx: index("movies_now_showing_idx").on(
      table.isNowShowing,
    ),
    movies_language_idx: index("movies_language_idx").on(table.language),
  }),
);

export const movieGenres = pgTable(
  "movie_genres",
  {
    movieId: uuid("movie_id")
      .references(() => movies.id, { onDelete: "cascade" })
      .notNull(),
    genreId: uuid("genre_id")
      .references(() => genres.id, { onDelete: "cascade" })
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.movieId, table.genreId] }),
    index("movie_genres_movie_idx").on(table.movieId),
    index("movie_genres_genre_idx").on(table.genreId),
  ],
);

export const shows = pgTable(
  "shows",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    movieId: uuid("movie_id")
      .references(() => movies.id, { onDelete: "cascade" })
      .notNull(),
    screenId: uuid("screen_id")
      .references(() => screens.id, { onDelete: "cascade" })
      .notNull(),
    startTime: timestamp("start_time").notNull(),
    endTime: timestamp("end_time").notNull(),
    basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("shows_movie_idx").on(table.movieId),
    index("shows_screen_idx").on(table.screenId),
    index("shows_time_range_idx").on(table.startTime, table.endTime),
    uniqueIndex("shows_screen_time_unique_idx").on(
      table.screenId,
      table.startTime,
    ),
  ],
);

// ============================================
// SHOW SEATS (Real-time availability)
// ============================================
export const showSeats = pgTable(
  "show_seats",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    showId: uuid("show_id")
      .references(() => shows.id, { onDelete: "cascade" })
      .notNull(),
    seatId: uuid("seat_id")
      .references(() => seats.id, { onDelete: "cascade" })
      .notNull(),
    status: showSeatStatusEnum("status").default("AVAILABLE").notNull(),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    holdExpiresAt: timestamp("hold_expires_at"),
    blockedBy: uuid("blocked_by").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("show_seats_show_idx").on(table.showId),
    index("show_seats_seat_idx").on(table.seatId),
    index("show_seats_status_idx").on(table.status),
    uniqueIndex("show_seats_unique_idx").on(table.showId, table.seatId),
    index("show_seats_available_idx")
      .on(table.showId, table.status)
      .where(eq(table.status, "AVAILABLE")),
  ],
);

// ============================================
// BOOKINGS & TICKETS
// ============================================
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingNumber: text("booking_number").unique().notNull(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "restrict" })
      .notNull(),
    showId: uuid("show_id")
      .references(() => shows.id, { onDelete: "restrict" })
      .notNull(),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    convenienceFee: decimal("convenience_fee", {
      precision: 10,
      scale: 2,
    }).default("0"),
    discountAmount: decimal("discount_amount", {
      precision: 10,
      scale: 2,
    }).default("0"),
    totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
    status: bookingStatusEnum("status").default("PENDING").notNull(),
    couponCode: text("coupon_code"),
    loyaltyPointsUsed: integer("loyalty_points_used").default(0),
    loyaltyPointsEarned: integer("loyalty_points_earned").default(0),
    expiresAt: timestamp("expires_at"), // Booking expires after 10 minutes if not paid
    checkedIn: boolean("checked_in").default(false),
    checkedInAt: timestamp("checked_in_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("bookings_user_idx").on(table.userId),
    index("bookings_show_idx").on(table.showId),
    index("bookings_status_idx").on(table.status),
    index("bookings_user_status_idx").on(table.userId, table.status),
    uniqueIndex("bookings_number_idx").on(table.bookingNumber),
  ],
);

export const tickets = pgTable(
  "tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ticketNumber: text("ticket_number").unique().notNull(),
    bookingId: uuid("booking_id")
      .references(() => bookings.id, { onDelete: "cascade" })
      .notNull(),
    showId: uuid("show_id")
      .references(() => shows.id, { onDelete: "restrict" })
      .notNull(),
    showSeatId: uuid("show_seat_id")
      .references(() => showSeats.id, { onDelete: "restrict" })
      .notNull(),
    seatId: uuid("seat_id")
      .references(() => seats.id, { onDelete: "restrict" })
      .notNull(),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    qrCode: text("qr_code"),
    isCheckedIn: boolean("is_checked_in").default(false),
    checkedInAt: timestamp("checked_in_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("tickets_booking_idx").on(table.bookingId),
    uniqueIndex("tickets_show_seat_idx").on(table.showSeatId),
    uniqueIndex("tickets_number_idx").on(table.ticketNumber),
    index("tickets_qr_code_idx").on(table.qrCode),
  ],
);

// ============================================
// PAYMENTS
// ============================================
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    paymentNumber: text("payment_number").unique().notNull(),
    bookingId: uuid("booking_id")
      .references(() => bookings.id, { onDelete: "restrict" })
      .notNull(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "restrict" })
      .notNull(),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    status: paymentStatusEnum("status").notNull(),
    paymentMethod: paymentMethodEnum("payment_method"),
    transactionId: text("transaction_id"),
    gateway: text("gateway"), // Razorpay, Stripe, etc.
    gatewayResponse: jsonb("gateway_response"),
    refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
    refundReason: text("refund_reason"),
    refundedAt: timestamp("refunded_at"),
    failureReason: text("failure_reason"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    payments_booking_idx: index("payments_booking_idx").on(table.bookingId),
    payments_user_idx: index("payments_user_idx").on(table.userId),
    payments_transaction_idx: uniqueIndex("payments_transaction_idx").on(
      table.transactionId,
    ),
    payments_status_idx: index("payments_status_idx").on(table.status),
  }),
);

// ============================================
// COUPONS & OFFERS
// ============================================
export const coupons = pgTable(
  "coupons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").unique().notNull(),
    description: text("description"),
    discountType: couponDiscountTypeEnum("discount_type").notNull(),
    discountValue: decimal("discount_value", {
      precision: 10,
      scale: 2,
    }).notNull(),
    minBookingAmount: decimal("min_booking_amount", {
      precision: 10,
      scale: 2,
    }),
    maxDiscountAmount: decimal("max_discount_amount", {
      precision: 10,
      scale: 2,
    }),
    validFrom: timestamp("valid_from").notNull(),
    validUntil: timestamp("valid_until").notNull(),
    usageLimit: integer("usage_limit"),
    usageCount: integer("usage_count").default(0),
    perUserLimit: integer("per_user_limit").default(1),
    applicableMovies: uuid("applicable_movies").array(), // Empty means all movies
    applicableTheaters: uuid("applicable_theaters").array(), // Empty means all theaters
    applicablePaymentMethods: paymentMethodEnum(
      "applicable_payment_methods",
    ).array(),
    minTickets: integer("min_tickets").default(1),
    maxTickets: integer("max_tickets"),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    coupons_code_idx: uniqueIndex("coupons_code_idx").on(table.code),
    coupons_valid_range_idx: index("coupons_valid_range_idx").on(
      table.validFrom,
      table.validUntil,
    ),
  }),
);

export const userCoupons = pgTable(
  "user_coupons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    couponId: uuid("coupon_id")
      .references(() => coupons.id, { onDelete: "cascade" })
      .notNull(),
    bookingId: uuid("booking_id").references(() => bookings.id, {
      onDelete: "set null",
    }),
    usedAt: timestamp("used_at").defaultNow().notNull(),
    discountAmount: decimal("discount_amount", {
      precision: 10,
      scale: 2,
    }).notNull(),
  },
  (table) => ({
    user_coupons_user_idx: index("user_coupons_user_idx").on(table.userId),
    user_coupons_coupon_idx: index("user_coupons_coupon_idx").on(
      table.couponId,
    ),
    user_coupons_unique_idx: uniqueIndex("user_coupons_unique_idx").on(
      table.userId,
      table.couponId,
      table.bookingId,
    ),
  }),
);

// ============================================
// CONCESSIONS (Food & Beverages)
// ============================================
export const concessions = pgTable(
  "concessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    theaterId: uuid("theater_id")
      .references(() => theaters.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    description: text("description"),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    category: concessionCategoryEnum("category").notNull(),
    imageUrl: text("image_url"),
    isAvailable: boolean("is_available").default(true),
    isVeg: boolean("is_veg").default(true),
    calories: integer("calories"),
    preparationTime: integer("preparation_time"), // in minutes
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    concessions_theater_idx: index("concessions_theater_idx").on(
      table.theaterId,
    ),
    concessions_category_idx: index("concessions_category_idx").on(
      table.category,
    ),
  }),
);

export const bookingConcessions = pgTable(
  "booking_concessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .references(() => bookings.id, { onDelete: "cascade" })
      .notNull(),
    concessionId: uuid("concession_id")
      .references(() => concessions.id, { onDelete: "restrict" })
      .notNull(),
    quantity: integer("quantity").notNull(),
    priceAtBooking: decimal("price_at_booking", {
      precision: 10,
      scale: 2,
    }).notNull(),
    specialInstructions: text("special_instructions"),
    readyAt: timestamp("ready_at"),
    collectedAt: timestamp("collected_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    booking_concessions_booking_idx: index(
      "booking_concessions_booking_idx",
    ).on(table.bookingId),
  }),
);

// ============================================
// REVIEWS & RATINGS
// ============================================
export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    movieId: uuid("movie_id")
      .references(() => movies.id, { onDelete: "cascade" })
      .notNull(),
    bookingId: uuid("booking_id").references(() => bookings.id, {
      onDelete: "set null",
    }),
    rating: integer("rating").notNull(), // 1-5
    title: text("title"),
    comment: text("comment"),
    isVerifiedPurchase: boolean("is_verified_purchase").default(false),
    likesCount: integer("likes_count").default(0),
    reportedCount: integer("reported_count").default(0),
    isApproved: boolean("is_approved").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    reviews_user_idx: index("reviews_user_idx").on(table.userId),
    reviews_movie_idx: index("reviews_movie_idx").on(table.movieId),
    reviews_rating_idx: index("reviews_rating_idx").on(table.rating),
    reviews_user_movie_unique_idx: uniqueIndex(
      "reviews_user_movie_unique_idx",
    ).on(table.userId, table.movieId),
  }),
);

export const reviewLikes = pgTable(
  "review_likes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reviewId: uuid("review_id")
      .references(() => reviews.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    review_likes_review_idx: index("review_likes_review_idx").on(
      table.reviewId,
    ),
    review_likes_unique_idx: uniqueIndex("review_likes_unique_idx").on(
      table.reviewId,
      table.userId,
    ),
  }),
);

// ============================================
// NOTIFICATIONS
// ============================================
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    type: notificationTypeEnum("type").notNull(),
    title: text("title").notNull(),
    message: text("message").notNull(),
    data: jsonb("data"),
    isRead: boolean("is_read").default(false),
    readAt: timestamp("read_at"),
    sentVia: text("sent_via").array(), // ['EMAIL', 'SMS', 'PUSH']
    sentAt: timestamp("sent_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at"),
  },
  (table) => ({
    notifications_user_idx: index("notifications_user_idx").on(table.userId),
    notifications_read_idx: index("notifications_read_idx").on(
      table.userId,
      table.isRead,
    ),
    notifications_sent_at_idx: index("notifications_sent_at_idx").on(
      table.sentAt,
    ),
  }),
);

// ============================================
// WAITLIST (For sold-out shows)
// ============================================
export const waitlist = pgTable(
  "waitlist",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    showId: uuid("show_id")
      .references(() => shows.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    seatPreference: seatTypeEnum("seat_preference"),
    numberOfSeats: integer("number_of_seats").notNull(),
    status: waitlistStatusEnum("status").default("ACTIVE").notNull(),
    notifiedAt: timestamp("notified_at"),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    waitlist_show_idx: index("waitlist_show_idx").on(table.showId),
    waitlist_user_idx: index("waitlist_user_idx").on(table.userId),
    waitlist_status_idx: index("waitlist_status_idx").on(table.status),
  }),
);

// ============================================
// USER REWARDS & LOYALTY
// ============================================
export const userRewards = pgTable(
  "user_rewards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .unique()
      .notNull(),
    points: integer("points").default(0).notNull(),
    lifetimePoints: integer("lifetime_points").default(0).notNull(),
    tier: userTierEnum("tier").default("BRONZE").notNull(),
    tierValidUntil: timestamp("tier_valid_until"),
    nextTierPoints: integer("next_tier_points"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    user_rewards_tier_idx: index("user_rewards_tier_idx").on(table.tier),
    user_rewards_points_idx: index("user_rewards_points_idx").on(table.points),
  }),
);

export const rewardTransactions = pgTable(
  "reward_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    bookingId: uuid("booking_id").references(() => bookings.id, {
      onDelete: "set null",
    }),
    points: integer("points").notNull(), // Positive for earning, negative for redemption
    type: text("type").notNull(), // EARNED, REDEEMED, EXPIRED, ADJUSTED
    description: text("description"),
    balanceAfter: integer("balance_after").notNull(),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    reward_transactions_user_idx: index("reward_transactions_user_idx").on(
      table.userId,
    ),
    reward_transactions_booking_idx: index(
      "reward_transactions_booking_idx",
    ).on(table.bookingId),
  }),
);

// ============================================
// AUDIT LOGS (For compliance)
// ============================================
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(), // CREATE, UPDATE, DELETE, VIEW, LOGIN, LOGOUT
    entityType: text("entity_type").notNull(), // booking, payment, user, etc.
    entityId: uuid("entity_id"),
    oldData: jsonb("old_data"),
    newData: jsonb("new_data"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    requestId: text("request_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    audit_logs_user_idx: index("audit_logs_user_idx").on(table.userId),
    audit_logs_entity_idx: index("audit_logs_entity_idx").on(
      table.entityType,
      table.entityId,
    ),
    audit_logs_action_idx: index("audit_logs_action_idx").on(table.action),
    audit_logs_created_at_idx: index("audit_logs_created_at_idx").on(
      table.createdAt,
    ),
  }),
);

// ============================================
// CACHING & SESSION MANAGEMENT
// ============================================
export const cache = pgTable(
  "cache",
  {
    key: text("key").primaryKey(),
    value: jsonb("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    cache_expires_idx: index("cache_expires_idx").on(table.expiresAt),
  }),
);

// ============================================
// ANALYTICS & REPORTING
// ============================================
export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    eventName: text("event_name").notNull(),
    eventData: jsonb("event_data"),
    pageUrl: text("page_url"),
    referrer: text("referrer"),
    sessionId: text("session_id"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    analytics_events_name_idx: index("analytics_events_name_idx").on(
      table.eventName,
    ),
    analytics_events_user_idx: index("analytics_events_user_idx").on(
      table.userId,
    ),
    analytics_events_created_at_idx: index(
      "analytics_events_created_at_idx",
    ).on(table.createdAt),
  }),
);

// ============================================
// EXPORT ALL TABLES
// ============================================
export const schema = {
  // Users & Auth
  users,
  sessions,
  accounts,
  verifications,

  // Cinemas
  cinemaChains,
  theaters,
  screens,
  seats,

  // Movies
  genres,
  movies,
  movieGenres,
  shows,
  showSeats,

  // Bookings
  bookings,
  tickets,

  // Payments
  payments,

  // Offers
  coupons,
  userCoupons,

  // Food & Beverages
  concessions,
  bookingConcessions,

  // Engagement
  reviews,
  reviewLikes,
  notifications,
  waitlist,

  // Loyalty
  userRewards,
  rewardTransactions,

  // System
  auditLogs,
  cache,
  analyticsEvents,
};
