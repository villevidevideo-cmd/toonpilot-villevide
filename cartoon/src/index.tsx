import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { Video, Props } from './Video';
import { Logo } from './Logo';
import { Banc, Film, dureeFilm } from './Banc';
import { Recit, dureeRecit } from './Recit2D';

const Root: React.FC = () => (
  <>
  <Composition id="Banc" component={Banc as React.FC<any>} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={{ plans: [] }} />
  <Composition id="Film" component={Film as React.FC<any>} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={{ plans: [] }}
    calculateMetadata={({ props }: { props: any }) => ({ fps: props.fps || 30, durationInFrames: Math.max(2, Math.round(dureeFilm(props.plans) * (props.fps || 30))) })} />
  <Composition id="Recit" component={Recit as React.FC<any>} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={{ plans: [] }}
    calculateMetadata={({ props }: { props: any }) => ({ fps: props.fps || 30, durationInFrames: Math.max(2, Math.round(dureeRecit(props.plans) * (props.fps || 30))) })} />
  <Composition id="Logo" component={Logo as React.FC<any>} width={1024} height={1024} fps={30} durationInFrames={1} defaultProps={{}} />
  <Composition
    id="Cartoon"
    component={Video as React.FC<any>}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={{ fps: 30, width: 1080, height: 1920, duration: 10, scenes: [] } as Props}
    calculateMetadata={({ props }: { props: any }) => ({
      durationInFrames: Math.max(2, Math.ceil(props.duration * props.fps)),
      fps: props.fps, width: props.width, height: props.height,
    })}
  />
  </>
);
registerRoot(Root);
