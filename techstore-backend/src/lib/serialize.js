/** Приводим запись Product из Prisma к формату API (snake_case по ТЗ). */
function productToDto(p) {
  return {
    id: p.id,
    title: p.title,
    short_description: p.shortDescription,
    description: p.description,
    category: p.category,
    price: Number(p.price),
    rating: p.rating,
    review_count: p.reviewCount,
    images: Array.isArray(p.images) ? p.images : [],
    specs: p.specs ?? {},
    stock_quantity: p.stockQuantity,
    created_at: p.createdAt,
  };
}

function userToDto(u) {
  return { id: u.id, email: u.email, role: u.role, created_at: u.createdAt };
}

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

module.exports = { productToDto, userToDto, round2 };
