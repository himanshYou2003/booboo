import React from "react";
import { G, Circle, Ellipse, Path, Rect } from "react-native-svg";
import type { CompanionId } from "../../content/companions";

export const ink = "#1b2536";
const paper = "#fff9df";
const gold = "#ffcd49";
const blue = "#75ceea";
const red = "#ff6760";

// Inks are drawn around a local origin, with the baseline at +40.
function Daisy({ fire = false }: { fire?: boolean }) {
  return (
    <>
      <Path
        d="M0 2Q-4 13 2 28M-1 28L-19 33L-27 29M1 28L16 40H22M2 26L22 25"
        fill="none"
        strokeWidth={3}
      />
      <Path
        d="M0 19Q-25 24 -24 5Q-3 3 0 19Q8 4 23 7Q18 23 0 19Z"
        fill="#6fcd76"
      />
      <G translateY={-11}>
        <Path
          d="M-9 -17C-10 -46 16 -40 10 -17C31 -37 42 -13 20 -7C44 -7 36 20 17 9C35 30 8 37 6 17C3 42 -23 28 -12 13C-34 24 -39 0 -19 -1C-45 -12 -21 -35 -9 -17Z"
          fill={fire ? "#ff6939" : paper}
        />
        <Circle r={17} fill={gold} />
        <Path d="M-7 -3v3M7 -3v3M-3 5q3 4 6 0" strokeWidth={3} fill="none" />
      </G>
    </>
  );
}

function House({ island = false }: { island?: boolean }) {
  return (
    <>
      {island && (
        <Path
          d="M-48 17L-31 44L-23 39L-10 59L4 40L18 50L45 18Z"
          fill="#6c7772"
        />
      )}
      <Ellipse cy={17} rx={48} ry={10} fill="#9bc653" />
      <Rect x={-26} y={-18} width={52} height={35} fill="#ffdfa5" />
      <Path d="M-36 -14L-3 -44L36 -14H24L-3 -31L-22 -14Z" fill={red} />
      <Path d="M-16 16V1a7 7 0 0 1 14 0v15Z" fill="#805255" />
      <Rect x={7} y={-6} width={13} height={13} fill={blue} />
      <Path d="M14 -5V7M7 1H20" strokeWidth={1.4} />
    </>
  );
}

function Whale() {
  return (
    <>
      <Path
        d="M38 -11Q62 2 69 -16Q54 -35 72 -41Q71 -31 77 -26Q84 -39 99 -35Q95 -21 81 -17C85 13 60 31 8 33C-31 35 -46 24 -46 -3C-46 -36 9 -43 38 -11Z"
        fill="#75b2e8"
      />
      <Path
        d="M-44 10Q-4 17 29 5Q56 4 71 -3Q63 26 9 33Q-36 34 -44 10Z"
        fill="#c8ede7"
      />
      <Path d="M16 4Q37 7 30 24Q9 25 8 13" fill="#75b2e8" />
      <Circle cx={-28} cy={-2} r={3} fill={ink} />
      <Path
        d="M-18 -30Q-26 -48 -41 -50M-15 -33Q-15 -55 -3 -55"
        fill="none"
        stroke={paper}
        strokeWidth={4}
      />
    </>
  );
}

function Bowl() {
  return (
    <>
      <Path
        d="M-11 2L26 -32C22 -44 48 -55 48 -41Q46 -27 31 -27L-4 9Z"
        fill="#b2d3dc"
      />
      <Path d="M-17 29V36Q0 41 17 36V29" fill="#ee963b" />
      <Path d="M-42 -7Q-38 34 0 34T42 -7" fill={gold} />
      <Ellipse cy={-6} rx={42} ry={12} fill={paper} />
      <Ellipse cy={-3} rx={34} ry={7} fill="#e49340" />
      <Path
        d="M-32 6Q-18 16 14 13M-19 -23q-7 -7 -1 -15t-1 -13M-6 -20q-6 -6 -1 -13"
        fill="none"
        stroke={paper}
        strokeWidth={3}
      />
    </>
  );
}

function Letter() {
  return (
    <G rotation={-12}>
      <Rect x={-42} y={-28} width={84} height={56} rx={4} fill={paper} />
      <Path d="M-41 26L-10 0H10L41 26" fill="#ffeab3" />
      <Path d="M-42 -26L0 7L42 -26" fill="#ffefcc" />
      <Circle r={9} fill={red} />
      <Path d="M0 4Q-9 -3 0 -2Q9 -3 0 4Z" fill={gold} stroke="none" />
    </G>
  );
}

function Wheel() {
  return (
    <>
      <Circle r={37} fill="none" strokeWidth={11} />
      <Circle r={37} stroke="#c97b3f" strokeWidth={6} fill="none" />
      <Path
        d="M-35 0H35M0 -35V35M-26 -26L26 26M26 -26L-26 26"
        fill="none"
        strokeWidth={4}
      />
      <Circle r={9} fill={gold} />
    </>
  );
}

function Egg() {
  return (
    <>
      <Path
        d="M-30 6C-30 -15 -14 -43 0 -43S30 -15 30 6Q30 38 0 38T-30 6Z"
        fill={paper}
      />
      <Path d="M-29 -4l12 7 13 -9 6 9 15 -14 12 9" fill="none" />
      <Path
        d="M-20 11q5 -6 9 0t9 0t9 0t9 0t9 0"
        stroke={red}
        strokeWidth={4}
        fill="none"
      />
      <Circle cy={-23} r={7} fill="#ffa17d" stroke="none" />
    </>
  );
}

function ObjectInk({
  id,
  chapter,
  text,
}: {
  id: CompanionId;
  chapter: number;
  text: string;
}) {
  if (/\b(letter|envelope|mailbag|invitation|postcard)\b/i.test(text))
    return <Letter />;
  if (/\b(whale|whales)\b/i.test(text)) return <Whale />;
  if (/\b(bowl|soup|spoon|spoons|supper)\b/i.test(text)) return <Bowl />;
  if (/\begg\b/i.test(text)) return <Egg />;
  switch (id) {
    case "pip":
      if (/watering can|inside the can/.test(text))
        return (
          <G rotation={-16}>
            <Path
              d="M-20 -23Q-2 -63 22 -23M23 -7C61 -42 59 21 22 12"
              fill="none"
              strokeWidth={7}
            />
            <Path
              d="M-18 8L-45 -22L-52 -17L-23 25H22L25 -24H-25L-23 25"
              fill={blue}
            />
            <Ellipse cy={-24} rx={25} ry={6} fill="#356278" />
            <Path d="M-57 -13L-41 -26L-50 -32L-63 -21Z" fill={gold} />
            <Path d="M-10 -10V17" stroke={paper} strokeWidth={4} />
            <Path d="M-50 -43Q-70 -53 -64 -61Q-53 -67 -50 -43Z" fill={blue} />
          </G>
        );
      if (/eleven flowers|family portrait/.test(text))
        return (
          <>
            {Array.from({ length: 11 }, (_, i) => (
              <G
                key={i}
                transform={`translate(${(i % 4) * 30 - 43} ${Math.floor(i / 4) * 29 - 25}) scale(.36)`}
              >
                <Daisy />
              </G>
            ))}
          </>
        );
      if (/door in the earth/.test(text)) return <House />;
      return /wheel|cart|repair/i.test(text) ? <Wheel /> : <Daisy />;
    case "mushroom":
      return (
        <>
          <Path
            fill={red}
            d="M0 39C-15 36 -48 -10 -28 -24Q0 -36 28 -24C48 -10 15 36 0 39Z"
          />
          <Path
            fill="#7bcd62"
            d="M0 -25Q-14 -42 -30 -36L-16 -26L-36 -15L-10 -17L0 -4L9 -19L31 -14L18 -25L32 -36Q9 -39 0 -25Z"
          />
          <Path
            d="M-18 -7L-16 -4M-8 5L-6 8M4 17L5 20M9 -6L10 -3M17 5L18 8"
            stroke={gold}
            strokeWidth={4}
          />
        </>
      );
    case "acorn":
      return (
        <>
          <Path fill="#efae57" d="M-39 -9L-30 31H30L39 -9Z" />
          <Path
            stroke="#995231"
            d="M-25 -7L-20 29M-10 -7L-6 29M10 -7L6 29M25 -7L20 29M-36 9H36M-33 20H33"
          />
          <Path
            fill={red}
            d="M-40 -9L-25 -21L-9 -15L4 -23L40 -9L23 14L4 -3L-14 8Z"
          />
          <Path
            d="M-25 -10C-23 -55 23 -55 25 -10"
            strokeWidth={6}
            fill="none"
          />
        </>
      );
    case "cactus":
      return (
        <>
          <Path
            d="M-7 39H10V25H25Q39 25 39 -7Q30 -18 21 -7V8H10V-32Q0 -50 -7 -32V-4H-22V-23Q-32 -35 -40 -23V-2Q-39 12 -7 12Z"
            fill="#65bc87"
          />
          <Path
            d="M-9 -24L-15 -29M0 11L6 5M24 18L28 12M-26 -11L-36 -17"
            fill="none"
          />
          <Path
            d="M-9 -31L-17 -44L-5 -42L-1 -53L6 -43L15 -45L8 -30Z"
            fill={red}
          />
        </>
      );
    case "peach":
      return (
        <>
          <Path
            d="M-20 17L-22 32M21 17V32M-34 29Q-39 34 -30 36L34 35Q46 34 44 25"
            fill="none"
            strokeWidth={5}
          />
          <Path d="M-32 -34H0L-3 -13L8 -5Q41 -5 39 20H-32Z" fill={paper} />
          <Path
            d="M-32 14H37M-10 -25H3M-12 -16H1M-10 -8H4M-5 0L11 -5"
            fill="none"
            stroke="#c64c5a"
            strokeWidth={4}
          />
        </>
      );
    case "bunny":
      return (
        <G rotation={-19}>
          <Path d="M0 -47V29Q-8 49 -20 32" strokeWidth={5} fill="none" />
          <Path
            d="M-47 3C-39 -49 37 -49 47 3Q34 -7 17 3Q0 -8 -17 3Q-35 -7 -47 3Z"
            fill={red}
          />
          <Path
            d="M-17 3Q-18 -22 0 -35Q18 -22 17 3Q0 -8 -17 3Z"
            fill="#ffc76b"
          />
        </G>
      );
    case "frog":
      return (
        <>
          <Path
            d="M0 49Q5 20 -39 -3Q-52 -30 -21 -35Q-3 -33 0 -13C6 -48 51 -48 44 -10Q39 3 12 10L0 49Z"
            fill="#7dd758"
          />
          <Path
            d="M0 46V-9M0 1L26 -19M0 10L-27 -18"
            fill="none"
            stroke="#225d53"
          />
          <Path d="M17 -46Q-2 -15 18 -15T17 -46Z" fill={blue} />
        </>
      );
    case "duck":
      return chapter === 0 ? (
        <Letter />
      ) : (
        <>
          <Ellipse cy={24} rx={48} ry={13} fill={paper} />
          {[18, 7, -4].map((y) => (
            <Ellipse key={y} cy={y} rx={34} ry={12} fill="#f7a548" />
          ))}
          <Path
            d="M-26 -8Q1 -25 28 -8L21 -4V12Q15 20 11 11V0L-13 -4Z"
            fill="#a44f26"
          />
          <Path d="M-13 -18L2 -23L14 -15L-1 -9Z" fill={gold} />
        </>
      );
    case "chick":
      return <Egg />;
    case "cat":
      return (
        <>
          <Ellipse cy={22} rx={47} ry={11} fill="#8d6494" />
          <Path
            fill="#453e60"
            d="M-30 20L-39 -32Q0 -46 39 -32L30 20Q0 29 -30 20Z"
          />
          <Path d="M-31 17L-33 4Q0 15 33 4L31 17Q0 28 -31 17Z" fill={red} />
          <Path
            d="M-16 -18L-12 -25L-8 -18L-2 -16L-8 -12L-6 -5L-13 -9L-19 -5L-17 -12L-22 -16Z"
            fill={gold}
          />
        </>
      );
    case "fox":
      return <Daisy fire />;
    case "bear":
      return <House />;
    case "turtle":
      return (
        <>
          <Path d="M-32 41V-46" strokeWidth={5} />
          <Path d="M-32 -39H37V5H-32Z" fill={paper} />
          <Path
            fill={ink}
            stroke="none"
            d="M-32 -39h17v22h-17ZM2 -39h17v22H2ZM-15 -17H2V5h-17ZM19 -17h18V5H19Z"
          />
        </>
      );
    case "bee":
      return (
        <>
          <Path
            d="M-27 -29L-33 -16V28Q-33 38 -24 38H24Q33 38 33 28V-16L27 -29Z"
            fill="#d2ffff"
          />
          <Path
            d="M-28 2Q-14 9 0 2T28 2V29Q28 33 22 33H-22Q-28 33 -28 29Z"
            fill={gold}
            stroke="none"
          />
          <Rect x={-30} y={-39} width={60} height={12} rx={4} fill="#d47743" />
          <G scale={0.46} translateY={5}>
            <Daisy />
          </G>
        </>
      );
    case "ladybug":
      return (
        <>
          <Path
            d="M-39 5L-11 10C-19 -16 -5 -40 14 -38Q40 -38 34 -12L23 0Q29 33 0 35Q-25 37 -39 5Z"
            fill={gold}
          />
          <Path d="M30 -21L48 -14L28 -8Z" fill="#ef6947" />
          <Circle cx={15} cy={-20} r={4} fill={ink} />
          <Path d="M-15 8Q6 4 10 14Q-9 31 -15 8Z" fill="#fff4bb" />
        </>
      );
    case "panda":
      return <House island />;
    case "otter":
      return (
        <>
          <Path fill={paper} d="M-25 39L-14 -15H14L25 39Z" />
          <Path fill={red} d="M-20 10L18 -1L21 12L-23 24Z" />
          <Path fill={gold} d="M-16 -16V-37H16V-16Z" />
          <Path d="M-22 -15H22M0 -37V-16" strokeWidth={4} />
          <Path fill={red} d="M-24 -37L0 -51L24 -37Z" />
        </>
      );
    case "owl":
      return (
        <>
          <Circle r={41} fill="#f6c469" opacity={0.25} stroke="none" />
          <Path
            d="M0 -43L12 -13L44 -12L20 9L26 40L0 23L-26 40L-20 9L-44 -12L-12 -13Z"
            fill={gold}
          />
          <Path d="M-9 -2V2M9 -2V2" strokeWidth={5} />
        </>
      );
    case "butterfly":
      return chapter === 0 && !/washcloth|ticket/i.test(text) ? (
        <Whale />
      ) : (
        <>
          <Path d="M16 -40A43 43 0 1 0 42 19Q-14 25 16 -40Z" fill="#ffe89a" />
          <Path
            d="M-41 -1L18 33M-31 -2L-36 6M-18 4L-25 12M-8 12L-14 19M4 20L-2 26"
            stroke="#3c7bca"
            fill="none"
            strokeWidth={3}
          />
        </>
      );
    case "axolotl":
      if (/courier|white speck/.test(text))
        return (
          <G>
            <Path
              d="M-17 8C-63 20 -51 -37 -31 -17C-23 -6 -43 -3 -39 -14"
              fill="none"
              strokeWidth={5}
              stroke={paper}
            />
            <Ellipse cx={6} rx={32} ry={20} fill="white" />
            <Circle cx={12} cy={-4} r={2} />
            <Circle cx={26} cy={-4} r={2} />
            <Path d="M14 6Q19 12 24 6" fill="none" />
            <G transform="translate(-6 -21) scale(.47)">
              <Letter />
            </G>
          </G>
        );
      if (/domino/.test(text))
        return (
          <G rotation={25}>
            <Rect x={-24} y={-43} width={48} height={86} rx={7} fill={paper} />
            <Path d="M-23 0H23" />
            {[-28, -12, 12, 28].map((y) => (
              <G key={y}>
                <Circle cx={-10} cy={y} r={3} />
                <Circle cx={10} cy={y} r={3} />
              </G>
            ))}
            <Circle r={3} cy={20} />
          </G>
        );
      return chapter === 0 ? (
        <Bowl />
      ) : chapter === 7 ? (
        <Egg />
      ) : chapter === 6 ? (
        <Wheel />
      ) : chapter >= 3 ? (
        <House />
      ) : (
        <Letter />
      );
  }
}

export function StoryObject(props: Parameters<typeof ObjectInk>[0]) {
  return (
    <G
      stroke={ink}
      strokeWidth={2.4}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ObjectInk {...props} />
    </G>
  );
}
