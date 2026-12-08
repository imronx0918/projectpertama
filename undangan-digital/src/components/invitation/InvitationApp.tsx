"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { ThemeKey } from "@/config/themes";
import { LyricPill } from "@/components/music/LyricPill";
import { MusicProvider, useMusic } from "@/components/music/MusicProvider";
import { VinylPlayer } from "@/components/music/VinylPlayer";
import { interaction, requestGyroPermission } from "@/components/three/interaction";
import { Scene3DLayer } from "@/components/three/Scene3DLoader";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { SPRING_SOFT } from "@/components/ui/motion";
import type { InvitationData } from "@/lib/types";
import { ClosingSection } from "./ClosingSection";
import { CoupleSection } from "./CoupleSection";
import { EventSection } from "./EventSection";
import { GallerySection } from "./GallerySection";
import { GiftSection } from "./GiftSection";
import { HeroSection } from "./HeroSection";
import { LoveStorySection } from "./LoveStorySection";
import { OpeningCover } from "./OpeningCover";
import { RsvpSection } from "./RsvpSection";

interface InvitationAppProps {
  data: InvitationData;
  theme: ThemeKey;
  guestName: string;
  maxGuests: number;
}

function Invitation({ data, theme, guestName, maxGuests }: InvitationAppProps) {
  const s = data.setting;
  const [opened, setOpened] = useState(false);
  const music = useMusic();

  // Kunci scroll selama sampul tampil.
  useEffect(() => {
    document.documentElement.style.overflow = opened ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [opened]);

  useEffect(() => {
    interaction.opened = false;
    window.scrollTo(0, 0);
  }, []);

  const open = () => {
    // Dipanggil langsung dari gestur klik agar audio & izin giroskop diizinkan browser.
    if (s.musicAutoplay) music.play();
    void requestGyroPermission();
    interaction.opened = true;
    window.scrollTo(0, 0);
    setOpened(true);
  };

  return (
    <>
      <Scene3DLayer theme={theme} />

      <AnimatePresence>
        {!opened && (
          <OpeningCover
            groom={s.groomNickname}
            bride={s.brideNickname}
            date={s.akadDate}
            guestName={guestName}
            onOpen={open}
          />
        )}
      </AnimatePresence>

      <motion.main
        className="relative z-10 overflow-x-clip"
        initial={false}
        animate={opened ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
        transition={{ ...SPRING_SOFT, opacity: { duration: 0.8 } }}
        aria-hidden={!opened}
        style={{ pointerEvents: opened ? "auto" : "none" }}
      >
        <HeroSection groom={s.groomNickname} bride={s.brideNickname} date={s.akadDate} hashtag={s.hashtag} />
        <WaveDivider variant={0} />
        <CoupleSection s={s} />
        <WaveDivider variant={1} flip />
        <LoveStorySection stories={data.stories} />
        <WaveDivider variant={2} />
        <EventSection s={s} />
        <WaveDivider variant={0} flip />
        <GallerySection photos={data.photos} />
        <WaveDivider variant={1} />
        <GiftSection gifts={data.gifts} />
        <WaveDivider variant={2} flip />
        <RsvpSection initialWishes={data.wishes} guestName={guestName} maxGuests={maxGuests} />
        <ClosingSection s={s} />
      </motion.main>

      {opened && (
        <>
          <LyricPill />
          <VinylPlayer />
        </>
      )}
    </>
  );
}

export function InvitationApp(props: InvitationAppProps) {
  const s = props.data.setting;
  return (
    <div className="theme-bg relative min-h-[100svh]" data-theme={props.theme}>
      <MusicProvider src={s.musicUrl} title={s.musicTitle} artist={s.musicArtist} lrc={s.lyrics}>
        <Invitation {...props} />
      </MusicProvider>
    </div>
  );
}
