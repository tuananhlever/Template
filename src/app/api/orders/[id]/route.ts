import { getOrder } from "@/lib/checkout/orders";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) {
    return Response.json({ message: "Not found" }, { status: 404 });
  }
  return Response.json({ order });
}
