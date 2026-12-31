"use client";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button, StatusBadge } from "@lemonade/ui";
import { AppDispatch } from "@/redux/store";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";
import { errorMessage } from "@/lib/api-error";
import { SearchBox } from "@/components/global/SearchBox";
import { CategoryDialog } from "@/components/categories/CategoryDialog";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { Category, CategoryType } from "@/features/categories/api";
import { useCategoryListQuery } from "@/features/categories/queries";
import {
  useApproveCategoryMutation,
  useDeleteCategoryMutation,
} from "@/features/categories/mutations";

// Where each list is used, so the page can lead back to it.
const HINTS: Record<CategoryType, string> = {
  tribes: "People pick one of these when they create a tribe.",
  business:
    "Business owners pick from these when they list a business. New names members type in wait here for approval.",
  report: "People pick one of these as the reason when they report a thread.",
};

// Add, rename and remove the options in one category list.
export function CategoriesManager({ type }: { type: CategoryType }) {
  const dispatch = useDispatch<AppDispatch>();
  const { value: searchValue, setValue: setSearchValue, term } = useSearchTerm();
  const { data, isLoading } = useCategoryListQuery(type, { search: term });
  const remove = useDeleteCategoryMutation();
  const approve = useApproveCategoryMutation();
  // `null` is a new category; `undefined` means the dialog is closed.
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);

  const categories = data?.categories ?? [];

  const toast = (message: string, kind: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message, type: kind }));

  const onDelete = (category: Category) => {
    if (!window.confirm(`Remove "${category.name}"? Items already using it keep their label.`))
      return;
    remove.mutate(category.id, {
      onSuccess: () => toast(apiMessage("Category removed"), "success"),
      onError: (error) => toast(errorMessage(error, "Couldn't remove that category."), "error"),
    });
  };

  const onApprove = (category: Category) =>
    approve.mutate(category.id, {
      onSuccess: () => toast(apiMessage("Category approved"), "success"),
      onError: (error) => toast(errorMessage(error, "Couldn't approve that category."), "error"),
    });

  return (
    <>
      <section className="mt-6 flex flex-col gap-5 px-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semiBold text-body-l">
              {data?.label ?? "Categories"} ({categories.length})
            </p>
            <p className="text-text-grey text-body-s">{HINTS[type]}</p>
          </div>
          <div className="flex gap-3">
            <SearchBox
              value={searchValue}
              onChange={setSearchValue}
              label="Search categories"
              placeholder="Search categories..."
            />
            <Button
              variant="brand"
              className="flex h-10 rounded-xl"
              onClick={() => setEditing(null)}
            >
              <PlusIcon className="h-3.75 w-3.75 text-white" />
              <p className="text-body-l font-medium text-white">New category</p>
            </Button>
          </div>
        </div>
        <div className="rounded-xl bg-white p-5">
          {categories.length > 0 ? (
            <ul className="divide-grey-20 divide-y">
              {categories.map((category) => (
                <li key={category.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-body-s flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                      {category.name}
                      {category.status === "pending" && (
                        <StatusBadge status="pending" label="Waiting for approval" />
                      )}
                    </p>
                    {category.description && (
                      <p className="text-text-grey text-meta truncate">{category.description}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {category.status === "pending" && (
                      <Button
                        variant="brand"
                        className="mr-2 h-8 rounded-lg px-3"
                        disabled={approve.isPending}
                        onClick={() => onApprove(category)}
                      >
                        <p className="text-body-s font-medium text-white">Approve</p>
                      </Button>
                    )}
                    <button
                      type="button"
                      aria-label={`Edit ${category.name}`}
                      className="cursor-pointer p-1"
                      onClick={() => setEditing(category)}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${category.name}`}
                      className="text-red-1 cursor-pointer p-1"
                      disabled={remove.isPending}
                      onClick={() => onDelete(category)}
                    >
                      <Trash2Icon className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-text-grey text-body-s">
              {isLoading ? "Loading..." : "No categories yet."}
            </p>
          )}
        </div>
      </section>

      {editing !== undefined && (
        <CategoryDialog
          key={editing?.id ?? "new"}
          type={type}
          iconOptions={data?.icon_options}
          category={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            toast(apiMessage("Category saved"), "success");
            setEditing(undefined);
          }}
          onError={(message) => toast(message, "error")}
        />
      )}
    </>
  );
}
