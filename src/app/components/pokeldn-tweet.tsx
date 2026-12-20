import { EmbeddedTweet } from "react-tweet";
import type { Tweet } from "react-tweet/api";

// Public snapshot used because the syndication endpoint can reject build requests.
const tweet = {
  __typename: "Tweet",
  id_str: "2112166625021743599",
  lang: "en",
  created_at: "2026-10-19T12:59:00Z",
  text: "Trade from any Pokémon game between your phone (iOS & Android) and your Switch (1 & 2), no mods, no jailbreak, no root.",
  display_text_range: [0, 119],
  user: {
    id_str: "1248620862372114436",
    name: "Decrypt",
    screen_name: "DecryptTV",
    profile_image_url_https:
      "https://pbs.twimg.com/profile_images/1553765968505085953/T3qxGh5p_200x200.jpg",
    profile_image_shape: "Circle",
    verified: false,
    is_blue_verified: false,
  },
  edit_control: {
    edit_tweet_ids: ["2112166625021743599"],
    editable_until_msecs: "0",
    is_edit_eligible: false,
    edits_remaining: "0",
  },
  isEdited: false,
  isStaleEdit: false,
  favorite_count: 11338,
  conversation_count: 155,
  news_action_type: "conversation",
  mediaDetails: [
    {
      type: "video",
      display_url: "x.com",
      expanded_url: "https://x.com/DecryptTV/status/2112166625021743599",
      ext_media_availability: {
        status: "Available",
      },
      ext_media_color: {
        palette: [],
      },
      indices: [119, 119],
      media_url_https:
        "https://pbs.twimg.com/amplify_video_thumb/2111492226060533760/img/JvzCvtsB4tlOhrZQ.jpg",
      original_info: {
        height: 1280,
        width: 720,
        focus_rects: [],
      },
      sizes: {
        large: {
          h: 1280,
          w: 720,
          resize: "fit",
        },
        medium: {
          h: 1280,
          w: 720,
          resize: "fit",
        },
        small: {
          h: 1280,
          w: 720,
          resize: "fit",
        },
        thumb: {
          h: 1280,
          w: 720,
          resize: "fit",
        },
      },
      url: "https://x.com/DecryptTV/status/2112166625021743599",
      video_info: {
        aspect_ratio: [9, 16],
        variants: [
          {
            url: "https://video.twimg.com/amplify_video/2111492226060533760/vid/avc1/320x568/QYA1gaGcYBxAPii3.mp4?tag=14",
            bitrate: 632000,
            content_type: "video/mp4",
          },
          {
            url: "https://video.twimg.com/amplify_video/2111492226060533760/vid/avc1/480x852/WhWjkYQF8y9ZGirg.mp4?tag=14",
            bitrate: 950000,
            content_type: "video/mp4",
          },
          {
            url: "https://video.twimg.com/amplify_video/2111492226060533760/vid/avc1/720x1280/mlimZ_PcbiJL0EUV.mp4?tag=14",
            bitrate: 2176000,
            content_type: "video/mp4",
          },
        ],
      },
    },
  ],
} satisfies Tweet;

export function PokeldnTweet() {
  return (
    <figure className="not-prose my-8 w-full max-w-[430px]">
      <EmbeddedTweet tweet={tweet} />
      <figcaption className="px-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        627,134 views · 11,338 likes · 780 reposts
        <span className="block">
          Engagement as of <time dateTime="2026-12-20">December 20, 2026</time>
        </span>
      </figcaption>
    </figure>
  );
}
