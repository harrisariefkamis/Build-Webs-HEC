'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { radarSkillMeta, type RadarSkillKey } from '@/data/dashboard-learning';
import type { SkillProgressItem } from './dashboard-provider';

const stageLabels = [
  { level: 1, label: 'L1 Beginner' },
  { level: 2, label: 'L2 Developing' },
  { level: 3, label: 'L3 Intermediate' },
  { level: 4, label: 'L4 Advanced' },
  { level: 5, label: 'L5 Mastery' },
];

const axisOrder: RadarSkillKey[] = ['speaking', 'reading', 'writing', 'listening'];

export default function SkillModuleRadar({
  skills,
  compact = false,
}: {
  skills: SkillProgressItem[];
  compact?: boolean;
}) {
  const [focusedSkill, setFocusedSkill] = useState<RadarSkillKey>('speaking');
  const size = 280;
  const center = size / 2;
  const maxRadius = 92;

  const skillByKey = new Map(skills.map((s) => [s.skillKey, s]));
  const orderedSkills = axisOrder.map(
    (key) =>
      skillByKey.get(key) ?? {
        skillKey: key,
        score: 15,
        levelStage: 1,
        completedModules: 0,
        totalModules: 4,
        lastPracticedAt: null,
      },
  );

  // 4 axes: top (Speaking), right (Reading), bottom (Writing), left (Listening)
  const getPoint = (index: number, ratio: number) => {
    const angle = (-Math.PI / 2) + (index * Math.PI) / 2;
    const x = center + Math.cos(angle) * maxRadius * ratio;
    const y = center + Math.sin(angle) * maxRadius * ratio;
    return { x, y };
  };

  const dataPoints = orderedSkills.map((item, idx) =>
    getPoint(idx, Math.max(0.15, item.score / 100)),
  );
  const polygonPoints = dataPoints.map((pt) => `${pt.x},${pt.y}`).join(' ');

  const activeSkill =
    orderedSkills.find((item) => item.skillKey === focusedSkill) ?? orderedSkills[0];
  const activeMeta = radarSkillMeta[activeSkill.skillKey];

  return (
    <div className={`dash-radar-wrap${compact ? ' is-compact' : ''}`}>
      <div className="dash-radar-visual">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="dash-radar-svg"
          role="img"
          aria-label="User Learning Skill Module Radar untuk Speaking, Reading, Writing, dan Listening"
        >
          {[0.2, 0.4, 0.6, 0.8, 1].map((ringRatio, idx) => {
            const pts = axisOrder
              .map((_, axisIdx) => {
                const p = getPoint(axisIdx, ringRatio);
                return `${p.x},${p.y}`;
              })
              .join(' ');
            return (
              <polygon
                key={ringRatio}
                points={pts}
                fill={idx % 2 === 0 ? 'rgb(32 182 168 / 4%)' : 'transparent'}
                stroke="#cfe4e0"
                strokeWidth="1"
              />
            );
          })}

          {axisOrder.map((key, idx) => {
            const outer = getPoint(idx, 1);
            return (
              <line
                key={key}
                x1={center}
                y1={center}
                x2={outer.x}
                y2={outer.y}
                stroke="#cfe4e0"
                strokeWidth="1"
              />
            );
          })}

          {[1, 2, 3, 4, 5].map((lvl) => (
            <text
              key={lvl}
              x={center + 6}
              y={center - (maxRadius * (lvl * 0.2)) + 3}
              className="dash-radar-ring-label"
            >
              L{lvl}
            </text>
          ))}

          <polygon
            points={polygonPoints}
            fill="rgb(32 182 168 / 26%)"
            stroke="#087c75"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {orderedSkills.map((item, idx) => {
            const pt = dataPoints[idx];
            const isSelected = item.skillKey === focusedSkill;
            const labelPos = getPoint(idx, 1.24);
            return (
              <g key={item.skillKey}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 6.5 : 4.5}
                  fill={isSelected ? '#f6d34d' : '#087c75'}
                  stroke="#123b43"
                  strokeWidth="2"
                  className="dash-radar-dot"
                  onClick={() => setFocusedSkill(item.skillKey)}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y + 4}
                  textAnchor="middle"
                  className={`dash-radar-axis-label${isSelected ? ' is-selected' : ''}`}
                  onClick={() => setFocusedSkill(item.skillKey)}
                >
                  {radarSkillMeta[item.skillKey].label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="dash-radar-legend" aria-label="Tahap level skill">
          {stageLabels.map((item) => (
            <span key={item.level} className="dash-radar-legend-pill">
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="dash-radar-details">
        <div className="dash-radar-skill-grid">
          {orderedSkills.map((item) => {
            const meta = radarSkillMeta[item.skillKey];
            const isSelected = item.skillKey === focusedSkill;
            return (
              <button
                key={item.skillKey}
                type="button"
                className={`dash-radar-skill-card${isSelected ? ' is-selected' : ''}`}
                onClick={() => setFocusedSkill(item.skillKey)}
              >
                <div className="dash-radar-skill-top">
                  <strong>{meta.label}</strong>
                  <span className="dash-stage-tag">L{item.levelStage}</span>
                </div>
                <div className="dash-progress-track" aria-hidden="true">
                  <div
                    className="dash-progress-fill"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
                <small>
                  Skor {item.score}% · {item.completedModules} modul selesai
                </small>
              </button>
            );
          })}
        </div>

        <div className="dash-radar-active-box">
          <div>
            <span className="dash-eyebrow-mini">ANALISIS SKILL TERPILIH</span>
            <h3>
              {activeMeta.label} — Level {activeSkill.levelStage} (
              {stageLabels[activeSkill.levelStage - 1]?.label})
            </h3>
            <p>{activeMeta.description}</p>
          </div>
          <Link href={activeMeta.href} className="button button-small button-primary">
            Mulai Latihan {activeMeta.label}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
