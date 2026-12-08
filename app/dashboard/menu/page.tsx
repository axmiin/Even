export const dynamic = "force-dynamic";

import { getOwnerRestaurant, getOwnerMenu } from "@/lib/owner-data";
import { ChevronDown, ChevronUp, Trash } from "@/app/components/icons";
import AddCategoryForm from "./AddCategoryForm";
import AddItemForm from "./AddItemForm";
import CategoryImageUpload from "./CategoryImageUpload";
import EditableCategoryName from "./EditableCategoryName";
import EditableItem from "./EditableItem";
import { deleteCategory, moveCategory, deleteItem, moveItem, reorderCategories, reorderItems } from "./actions";
import SortableList from "./SortableList";
import CsvTools from "./CsvTools";
import ConfirmButton from "../ConfirmButton";
import EmptyState from "../EmptyState";
import styles from "../dashboard.module.css";

export default async function MenuEditorPage() {
  const restaurant = await getOwnerRestaurant();

  if (!restaurant) {
    return (
      <EmptyState
        title="No restaurant linked yet"
        body="We couldn't find a restaurant for this account."
      />
    );
  }

  const categories = await getOwnerMenu(restaurant.id);
  const itemCount = categories.reduce((n, c) => n + c.menu_items.length, 0);

  return (
    <div className={styles.narrow}>
      <div className={styles.pageHead}>
        <div>
          <h1>Menu</h1>
          <p className={styles.pageSub}>
            {categories.length} categor{categories.length === 1 ? "y" : "ies"} ·{" "}
            {itemCount} item{itemCount === 1 ? "" : "s"}. Click any name or
            price to edit it.
          </p>
        </div>
      </div>

      <CsvTools restaurantId={restaurant.id} categories={categories} />

      <SortableList
        label="category"
        onReorder={reorderCategories}
        entries={categories.map((cat, i) => ({
          id: cat.id,
          node: (
        <section className={`card ${styles.category}`}>
          <div className={styles.catHeader}>
            <CategoryImageUpload
              restaurantId={restaurant.id}
              categoryId={cat.id}
              currentUrl={cat.image_url}
            />
            <div className={styles.catTitle}>
              <EditableCategoryName id={cat.id} name={cat.name} />
              <div className={styles.catCount}>
                {cat.menu_items.length} item{cat.menu_items.length === 1 ? "" : "s"}
              </div>
            </div>

            <div className={styles.actions}>
              <form action={moveCategory}>
                <input type="hidden" name="restaurant_id" value={restaurant.id} />
                <input type="hidden" name="id" value={cat.id} />
                <input type="hidden" name="direction" value="up" />
                <IconButton label="Move category up" disabled={i === 0}>
                  <ChevronUp />
                </IconButton>
              </form>
              <form action={moveCategory}>
                <input type="hidden" name="restaurant_id" value={restaurant.id} />
                <input type="hidden" name="id" value={cat.id} />
                <input type="hidden" name="direction" value="down" />
                <IconButton label="Move category down" disabled={i === categories.length - 1}>
                  <ChevronDown />
                </IconButton>
              </form>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={cat.id} />
                <ConfirmButton
                  label="Delete category"
                  message={`Delete "${cat.name}" and all of its items? This can't be undone.`}
                  className="btn btn-ghost btn-icon btn-danger"
                >
                  <Trash />
                </ConfirmButton>
              </form>
            </div>
          </div>

          <div className={styles.items}>
            {cat.menu_items.length === 0 && (
              <div className={styles.itemsEmpty}>No items yet. Add the first one below.</div>
            )}
            <SortableList
              label="item"
              onReorder={reorderItems}
              entries={cat.menu_items.map((item, j) => ({
                id: item.id,
                node: (
              <div className={styles.item}>
                <div className={styles.itemMain}>
                  <EditableItem item={item} currency={restaurant.currency} />
                </div>
                <div className={styles.itemActions}>
                  <form action={moveItem}>
                    <input type="hidden" name="category_id" value={cat.id} />
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="up" />
                    <IconButton label="Move item up" disabled={j === 0}>
                      <ChevronUp />
                    </IconButton>
                  </form>
                  <form action={moveItem}>
                    <input type="hidden" name="category_id" value={cat.id} />
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="down" />
                    <IconButton label="Move item down" disabled={j === cat.menu_items.length - 1}>
                      <ChevronDown />
                    </IconButton>
                  </form>
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <ConfirmButton
                      label="Delete item"
                      message={`Delete "${item.name}"?`}
                      className="btn btn-ghost btn-icon btn-danger"
                    >
                      <Trash />
                    </ConfirmButton>
                  </form>
                </div>
              </div>
                ),
              }))}
            />
          </div>

          <div className={styles.addItem}>
            <AddItemForm categoryId={cat.id} />
          </div>
        </section>
          ),
        }))}
      />

      <section className={styles.addCategory}>
        <h2>{categories.length === 0 ? "Add your first category" : "Add a category"}</h2>
        <AddCategoryForm restaurantId={restaurant.id} />
      </section>
    </div>
  );
}

function IconButton({
  children,
  label,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      aria-label={label}
      title={label}
      className="btn btn-ghost btn-icon"
    >
      {children}
    </button>
  );
}
