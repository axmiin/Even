export const dynamic = "force-dynamic";

import { getOwnerRestaurant, getOwnerMenu } from "@/lib/owner-data";
import AddCategoryForm from "./AddCategoryForm";
import AddItemForm from "./AddItemForm";
import CategoryImageUpload from "./CategoryImageUpload";
import EditableCategoryName from "./EditableCategoryName";
import EditableItem from "./EditableItem";
import { deleteCategory, moveCategory, deleteItem, moveItem } from "./actions";
import CsvTools from "./CsvTools";

export default async function MenuEditorPage() {
  const restaurant = await getOwnerRestaurant();

  if (!restaurant) {
    return (
      <div style={{ padding: "40px 20px", maxWidth: 480, margin: "0 auto" }}>
        <p>No restaurant is linked to your account yet.</p>
      </div>
    );
  }

  const categories = await getOwnerMenu(restaurant.id);

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1 style={{ fontSize: 22, margin: 0 }}>Menu</h1>
        <a href="/dashboard" style={{ fontSize: 13 }}>
          &larr; Back
        </a>
      </div>

      <CsvTools restaurantId={restaurant.id} categories={categories} />

      {categories.length === 0 && (
        <p style={{ color: "#6e6457", fontSize: 14 }}>
          No categories yet — add your first one below.
        </p>
      )}

      {categories.map((cat, i) => (
        <div
          key={cat.id}
          style={{
            border: "1px solid #e6dcc5",
            borderRadius: 10,
            padding: 18,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
              gap: 12,
            }}
          >
            <EditableCategoryName id={cat.id} name={cat.name} />

            <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
              <form action={moveCategory}>
                <input type="hidden" name="restaurant_id" value={restaurant.id} />
                <input type="hidden" name="id" value={cat.id} />
                <input type="hidden" name="direction" value="up" />
                <IconButton disabled={i === 0}>↑</IconButton>
              </form>
              <form action={moveCategory}>
                <input type="hidden" name="restaurant_id" value={restaurant.id} />
                <input type="hidden" name="id" value={cat.id} />
                <input type="hidden" name="direction" value="down" />
                <IconButton disabled={i === categories.length - 1}>↓</IconButton>
              </form>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={cat.id} />
                <IconButton danger>Delete</IconButton>
              </form>
            </div>
          </div>

          <CategoryImageUpload
            restaurantId={restaurant.id}
            categoryId={cat.id}
            currentUrl={cat.image_url}
          />

          <div style={{ marginTop: 12 }}>
            {cat.menu_items.map((item, j) => (
              <div key={item.id} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <EditableItem item={item} />
                </div>
                <div style={{ display: "flex", gap: 4, paddingTop: 10 }}>
                  <form action={moveItem}>
                    <input type="hidden" name="category_id" value={cat.id} />
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="up" />
                    <IconButton disabled={j === 0}>↑</IconButton>
                  </form>
                  <form action={moveItem}>
                    <input type="hidden" name="category_id" value={cat.id} />
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="down" />
                    <IconButton disabled={j === cat.menu_items.length - 1}>↓</IconButton>
                  </form>
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <IconButton danger>✕</IconButton>
                  </form>
                </div>
              </div>
            ))}
          </div>

          <AddItemForm categoryId={cat.id} />
        </div>
      ))}

      <div
        style={{
          border: "1px dashed #d8d2c2",
          borderRadius: 10,
          padding: 16,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
          Add a category
        </div>
        <AddCategoryForm restaurantId={restaurant.id} />
      </div>
    </div>
  );
}

function IconButton({
  children,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      style={{
        padding: "4px 8px",
        fontSize: 12,
        borderRadius: 5,
        border: "1px solid " + (danger ? "#e3b6b1" : "#d8d2c2"),
        background: danger ? "#fdeeee" : "#fff",
        color: disabled ? "#c7c0b0" : danger ? "#a3342b" : "#23201b",
        cursor: disabled ? "default" : "pointer",
      }}
    >
      {children}
    </button>
  );
}
