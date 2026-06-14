import React from 'react';
import YoutubeIframe from 'react-native-youtube-iframe';

interface YoutubePlayerProps {
  videoId: string;
  height: number;
  play?: boolean;
  onChangeState?: (event: string) => void;
}

export default function YoutubePlayer({ videoId, height, play, onChangeState }: YoutubePlayerProps) {
  return (
    <YoutubeIframe
      height={height}
      videoId={videoId}
      play={play}
      onChangeState={onChangeState}
    />
  );
}
