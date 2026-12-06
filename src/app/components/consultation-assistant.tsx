"use client";

import Image from "next/image";
import { Sparkles } from "lucide-react";
import styles from "./consultation-assistant.module.css";

export default function ConsultationAssistant() {
  return (
    <div className={styles.assistant}>
      <div className={styles.scene}>
        <div className={styles.mascotStage}>
          <span className={styles.mascotGlow} aria-hidden="true" />
          <Image
            alt="Haiya, maskot 3D HEC dengan headset dan gelembung percakapan"
            className={styles.mascot}
            height={320}
            loading="lazy"
            sizes="(max-width: 420px) 43vw, 270px"
            src="/icon/icon-logo-H.png"
            width={320}
          />
        </div>

        <aside className={styles.chatBubble} aria-label="Panduan dari Haiya">
          <div className={styles.chatHeading}>
            <span className={styles.chatIcon}>
              <Sparkles size={16} aria-hidden="true" />
            </span>
            <span>
              <strong>Haiya</strong>
              <small>Asisten virtual HEC</small>
            </span>
          </div>
          <p>
            Hai! Bingung memilih kelas? Aku bantu beri informasi dan arahkan
            konsultasi gratis bersama tim HEC.
          </p>
        </aside>
      </div>
    </div>
  );
}
