import { useMutation, useQueryClient } from "@tanstack/react-query";

import { invalidateFriendsLeaderboard } from "@entities/daily";
import { invalidateFriends } from "@entities/friend";
import type { FriendRequest } from "@entities/friend";
import { invalidatePlayers } from "@entities/player";
import { errorMessageKey } from "@shared/api";
import type { ErrorMessageKey } from "@shared/api";

import { answerFriendRequestMutationOptions } from "../api/answer-friend-request-mutations";
import type { FriendRequestAnswer } from "../api/answer-friend-request-mutations";

interface AnswerCallbacks {
  onAccepted: (name: string) => void;
  onError: (messageKey: ErrorMessageKey) => void;
}

// The answers return no data and change the relation, so the list and the profiles are re-read after each of them (ответы не несут данных и меняют отношение, поэтому после каждого перечитываются список и профили).
export const useAnswerFriendRequest = ({ onAccepted, onError }: AnswerCallbacks) => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    ...answerFriendRequestMutationOptions(),
    onSettled: () => Promise.all([invalidateFriends(queryClient), invalidatePlayers(queryClient)]),
    onError: (error) => onError(errorMessageKey(error)),
  });

  const answer = (id: string, kind: FriendRequestAnswer) => mutate({ answer: kind, id });

  return {
    isPending,
    accept: ({ id, user }: FriendRequest) =>
      mutate(
        { answer: "accept", id },
        {
          onSuccess: () => {
            void invalidateFriendsLeaderboard(queryClient);
            onAccepted(user.name);
          },
        },
      ),
    decline: ({ id }: Pick<FriendRequest, "id">) => answer(id, "decline"),
    withdraw: ({ id }: Pick<FriendRequest, "id">) => answer(id, "withdraw"),
  };
};
