"use client";

import { Multi, Radio } from "../components";
import { PAST_METHODS, STRUGGLE_DURATIONS } from "../data";
import { useOnboard, useScreenContent } from "./OnboardContext";

const s4Defaults = {
  question: "Can you share a little about your weight journey so far?",
  subtitle: "This helps your doctor understand your journey.",
  placeholderHigh: "Highest adult weight (lbs)",
  placeholderLow: "Lowest weight, past 5 yrs (lbs)",
  placeholderGoal: "Goal weight (lbs)",
  placeholderWaist: "Waist circumference (inches) — optional",
  ctaLabel: "Continue",
};

export function S4() {
  const { form, updateField, goTo } = useOnboard();
  const c = useScreenContent("s4", s4Defaults);

  return (
    <div className="sc">
      <div className="q">{c.question}</div>
      <div className="qs">{c.subtitle}</div>
      <div className="r2">
        <input
          className="inp"
          style={{ margin: 0 }}
          type="number"
          inputMode="numeric"
          placeholder={c.placeholderHigh}
          value={form.wtHigh}
          onChange={(event) => updateField("wtHigh", event.target.value)}
        />
        <input
          className="inp"
          style={{ margin: 0 }}
          type="number"
          inputMode="numeric"
          placeholder={c.placeholderLow}
          value={form.wtLow}
          onChange={(event) => updateField("wtLow", event.target.value)}
        />
      </div>
      <input
        className="inp"
        type="number"
        inputMode="numeric"
        placeholder={c.placeholderGoal}
        value={form.wtGoal}
        onChange={(event) => updateField("wtGoal", event.target.value)}
      />
      <input
        className="inp"
        type="number"
        inputMode="numeric"
        placeholder={c.placeholderWaist}
        value={form.waist}
        onChange={(event) => updateField("waist", event.target.value)}
      />
      <button
        type="button"
        className="cta"
        onClick={() => goTo("s5")}
      >
        {c.ctaLabel}
      </button>
    </div>
  );
}

const s5Defaults = {
  question: "How long has your weight been a concern for you?",
  options: STRUGGLE_DURATIONS,
  ctaLabel: "Continue",
};

export function S5() {
  const { form, updateField, goTo } = useOnboard();
  const c = useScreenContent("s5", s5Defaults);

  return (
    <div className="sc">
      <div className="q">{c.question}</div>
      <Radio
        options={c.options}
        value={form.s5}
        onSelect={(value) => updateField("s5", value)}
      />
      <button
        type="button"
        className="cta"
        disabled={!form.s5}
        onClick={() => goTo("s6")}
      >
        {c.ctaLabel}
      </button>
    </div>
  );
}

const s6Defaults = {
  question: "What have you tried before to lose weight?",
  subtitle: "Select all that apply.",
  options: PAST_METHODS,
  ctaLabel: "Continue",
};

export function S6() {
  const { form, toggleValue, goTo } = useOnboard();
  const c = useScreenContent("s6", s6Defaults);

  return (
    <div className="sc">
      <div className="q">{c.question}</div>
      <div className="qs">{c.subtitle}</div>
      <Multi
        options={c.options}
        values={form.s6}
        onToggle={(value) => toggleValue("s6", value)}
      />
      <button
        type="button"
        className="cta"
        disabled={form.s6.length === 0}
        onClick={() => goTo("s7")}
      >
        {c.ctaLabel}
      </button>
    </div>
  );
}
