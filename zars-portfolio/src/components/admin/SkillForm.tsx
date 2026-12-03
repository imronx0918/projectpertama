"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveSkill } from "@/app/admin/_actions/skills";
import { SKILL_LEVELS } from "@/lib/constants";
import { getSkillIcon, SKILL_ICON_NAMES } from "@/lib/icons";
import type { CategoryDTO, SkillDTO } from "@/lib/types";
import { Field, inputError } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { useAdminForm } from "./useAdminForm";

export function SkillForm({ skill, categories }: { skill?: SkillDTO; categories: CategoryDTO[] }) {
  const router = useRouter();
  const [icon, setIcon] = useState(skill?.icon ?? "code");
  const { errors: e, pending, onSubmit } = useAdminForm(saveSkill, (_s, form) => {
    if (skill) router.push("/admin/skills");
    else {
      form?.reset();
      setIcon("code");
    }
  });
  const Icon = getSkillIcon(icon);

  return (
    <form onSubmit={onSubmit} noValidate className="admin-card space-y-4 p-6">
      <h2 className="font-semibold text-slate-900">{skill ? "Edit Skill" : "Tambah Skill"}</h2>
      {skill && <input type="hidden" name="id" value={skill.id} />}
      <Field label="Nama Skill" htmlFor="name" error={e.name}>
        <input id="name" name="name" defaultValue={skill?.name} placeholder="Adobe Premiere Pro" className={inputError(e.name)} />
      </Field>
      <Field label="Kategori" htmlFor="categoryId" error={e.categoryId}>
        <select id="categoryId" name="categoryId" defaultValue={skill?.categoryId ?? categories[0]?.id} className={inputError(e.categoryId)}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Tingkat" htmlFor="level" error={e.level}>
          <select id="level" name="level" defaultValue={skill?.level ?? "Advanced"} className={inputError(e.level)}>
            {SKILL_LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </Field>
        <Field label="Urutan" htmlFor="sortOrder" error={e.sortOrder}>
          <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={skill?.sortOrder ?? 0} className={inputError(e.sortOrder)} />
        </Field>
      </div>
      <Field label="Nama Ikon (Lucide)" htmlFor="icon" error={e.icon}>
        <div className="flex gap-2">
          <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-lg border border-slate-300 bg-slate-50 text-slate-700">
            <Icon size={18} />
          </span>
          <select id="icon" name="icon" value={icon} onChange={(ev) => setIcon(ev.target.value)} className="admin-input font-mono">
            {SKILL_ICON_NAMES.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
      </Field>
      <div className="flex gap-2 pt-2">
        {skill && (
          <Link href="/admin/skills" className="admin-btn-secondary">
            Batal
          </Link>
        )}
        <SubmitButton pending={pending} className="admin-btn-primary flex-1">
          {skill ? "Simpan Perubahan" : "Tambah Skill"}
        </SubmitButton>
      </div>
    </form>
  );
}
