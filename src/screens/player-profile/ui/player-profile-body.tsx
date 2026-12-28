import type { PlayerProfile } from "@entities/player";

import type { usePlayerProfileScreen } from "../model/use-player-profile-screen";

import HeadToHeadCard from "./head-to-head-card";
import PlayerHero from "./player-hero";
import PlayerMainAction from "./player-main-action";
import PlayerStats from "./player-stats";

interface IPlayerProfileBody {
  profile: PlayerProfile;
  screen: ReturnType<typeof usePlayerProfileScreen>;
}

// After a block either way there is no head to head: the server drops it (после блокировки с любой стороны личных встреч нет: сервер их не присылает).
const PlayerProfileBody = ({ profile, screen }: IPlayerProfileBody) => (
  <>
    <PlayerHero profile={profile} />
    {profile.relation === "blocked" || profile.relation === "blocked_by" ? null : (
      <HeadToHeadCard profile={profile} now={screen.openedAt} />
    )}
    <PlayerStats profile={profile} />
    <PlayerMainAction
      profile={profile}
      isDisabled={screen.isDisabled}
      challengeLockReason={screen.challengeLockReason}
      onSend={screen.handleSend}
      onDecline={screen.handleDecline}
      onChallenge={screen.handleChallenge}
      onUnblock={screen.handleUnblock}
    />
  </>
);

export default PlayerProfileBody;
