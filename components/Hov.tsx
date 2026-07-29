'use client';

import { createElement, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { css } from '@/lib/css';

type Props = {
  as?: ElementType;
  style: string | CSSProperties;
  hover?: string | CSSProperties;
  children?: ReactNode;
} & Record<string, unknown>;

const resolve = (s: string | CSSProperties | undefined) =>
  typeof s === 'string' ? css(s) : s;

/**
 * Stand-in for the prototypes' `style-hover="..."` attribute: applies the hover
 * declarations on pointer enter / focus and removes them on leave.
 */
export default function Hov({ as = 'div', style, hover, children, ...rest }: Props) {
  const [on, setOn] = useState(false);
  const base = resolve(style) ?? {};
  const over = resolve(hover) ?? {};

  return createElement(
    as,
    {
      ...rest,
      style: on ? { ...base, ...over } : base,
      onMouseEnter: () => setOn(true),
      onMouseLeave: () => setOn(false),
      onFocus: () => setOn(true),
      onBlur: () => setOn(false),
    },
    children,
  );
}
