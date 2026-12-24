# App Store Requirements — Spec (draft)

**Status:** Draft · **Last updated:** 2026-12-23
**Repos:** mobile, backend and web

Apple will reject the app without these four things. This spec covers building them.

| # | Requirement | Apple guideline | Today |
|---|---|---|---|
| 1 | Delete your account in the app | 5.1.1(v) | Missing |
| 2 | Filter, report and block | 1.2 | Missing |
| 3 | Permission before sharing data with AI | 5.1.2(i) | Missing |
| 4 | Privacy policy and support page | 5.1.1(i), 1.5 | Only a footer email address |

**Not in this spec:** the store listing, screenshots, age rating and the reviewer's test login.

## New Settings screen

All four need a home in the app. Add `src/app/settings.tsx`, opened from Profile, with: AI features
(on/off), blocked users, community guidelines, privacy policy, support, log out and delete account.

---

## 1. Account deletion

Deactivating isn't enough for Apple: the account and its data must be deleted, including photos and
comments other people can see. Asking for the password first is allowed. Making people email us isn't.

**In the app:** Settings → Delete account → a screen listing what will be deleted → enter password →
confirm. Then clear the tokens and cached data, and return to login with a "Your account was deleted"
message.

**Endpoint:** `POST /users/api/delete-account-jwt/` with `{"password": "..."}`

| Case | Response |
|---|---|
| Correct password | 200 |
| Wrong password | 400, not 401. The app treats a 401 as an expired login |
| Too many wrong attempts | 429 |

**What has to happen**

| Data | Deleted with the user today? | Work needed |
|---|---|---|
| Profile, workouts, comments, likes, scores, insights, wearable connections | Yes | None |
| **Groups they own** | Yes, **for every member** | Hand the group to its longest-standing member first. Delete it only if nobody else is in it |
| **Photos on Cloudinary** | No | Delete in a Celery task that retries. Collect the photo IDs before deleting the user |
| **Saved refresh tokens** | No | Delete the user's `OutstandingToken` rows |
| Access at Whoop, Oura and Strava | No | Ask each provider to revoke it. A failure must not stop the deletion |

Run the database steps in one transaction, and start the Celery work only after it commits.

**Also fix**
- `/api/token/refresh/` returns a 500 for a deleted user. It should return 401, so their other
  devices log out.
- Replacing a workout photo leaves the old one on Cloudinary. Delete it at that point, or account
  deletion will miss it.

---

## 2. Filter, report and block

Users can post photos, comments, activity names, bios, usernames, group names and mottos.

### Filter
- **Text:** check it on the server against a word list before saving, using one shared helper for
  every field above. Return a 400 that says which field to change.
- **Photos:** nobody else sees a photo until it passes a check. Claude already looks at each photo to
  award bonus points, so have the same request also say whether it is appropriate. The owner sees
  "Checking photo…" until then. If the check fails or errors, the photo stays hidden.

### Report
- Add **Report** to every workout, comment, profile and group, with a reason: spam, harassment,
  sexual content, violence, or other.
- **Endpoint:** `POST /api/moderation/reports/`
- **Model:** `Report` with reporter, reported user, item, a copy of the text, reason, status and
  dates.
- The item disappears for the reporter straight away, and we get an email.
- Django admin lists open reports, with actions to dismiss, remove the content or suspend the user.
- **Our target:** respond to every report within 24 hours. Apple only says "timely".

### Block
- **Endpoints:** `GET` and `POST /api/moderation/blocks/`, `DELETE /api/moderation/blocks/<user_id>/`
- **Model:** `Block` with blocker and blocked user, unique together.
- Neither person sees the other's workouts or comments, or can like or comment on them. Filter in the
  database query, so the feed still fills up to 10 workouts.
- Leaderboards keep the row but show "Blocked user", so ranks stay correct.
- The blocked person isn't told.

### Also needed
- **Suspended users can still post.** Setting `is_active` to false stops new logins, but
  `get_user_from_token` doesn't check it. Replace the five copies with one shared helper that does.
- **The feed and comments only return usernames.** Add user IDs so the app knows who to report or
  block.
- **Community guidelines.** Write a short page saying abusive content isn't tolerated and accounts
  can be removed. New users accept it at sign-up and existing users at next launch. The guideline
  doesn't list this, but it gives us clear grounds for removing people.

---

## 3. AI permission

Apple requires us to say what is shared with third-party AI and get explicit permission first. A line
in the privacy policy isn't enough.

**What we send today**

| Feature | Data | Sent to |
|---|---|---|
| Photo check | The photo and exercise name | Anthropic (Claude) |
| Weekly insight | Workout counts, minutes, activity names, drinks, points and rank. No username | Anthropic (Claude) |
| Voice logging (being built) | The recording, then its text | Deepgram, then Anthropic |

**The screen:** shown once after login, before anything is sent. Existing users see it too.

> **Use AI features?**
> With your permission, we send your workout photos, weekly workout stats and voice recordings to our
> AI providers, Anthropic and Deepgram. They're used to check photos, write your weekly insight and
> fill in workouts you describe.
> You can change this at any time in Settings.
>
> [Allow]  [Not now]

Both buttons look equally prominent. Closing the screen counts as "Not now".

**Saying no:** logging workouts, leaderboards, groups and comments all still work. Photos, photo
bonus points, weekly insights and voice logging are turned off, with a short explanation where each
would be.

**Backend**
- Store the answer on `Profile`: `ai_consent_at` (empty means no) and `ai_consent_version`. If we add
  a provider or send new data, raise the version and ask again.
- Check it on the server, right before each call: in `verify_workout_image`, `generate_weekly_insight`
  and the voice endpoint. Hiding buttons in the app isn't enough, because insights run by themselves
  every Monday.
- **Everyone starts as "no"**, including existing users. Add the same screen to the web app, or web
  users will lose these features.

**Never send Strava data to AI.** Strava's API policy (5.3) forbids it, even with permission. Leave
Strava workouts (`external_id` starting with `strava_`) out of insights and photo checks. Also leave
out points and rank for anyone with Strava workouts that week, since those are partly based on them.

---

## 4. Privacy policy and support

Add public pages to the web app that work without logging in: `/privacy`, `/support` and
`/guidelines`. Link all three from Settings, and the policy from sign-up. App Store Connect needs the
privacy and support links too.

**The privacy policy must say**
- What we collect: account details, profile (including birthday and location), workouts, photos,
  comments, wearable data and voice recordings.
- What we use each one for.
- Who receives it: Railway, Vercel, Cloudinary, Anthropic, Deepgram, our email provider, and Whoop,
  Oura and Strava. Also that they protect it to the same standard. Check each provider's terms before
  claiming that.
- How long we keep it, and how to delete it or withdraw AI permission.
- That we don't use fitness data for advertising.
- How to contact us.

**The support page** needs a contact email and short answers for common problems, including deleting an
account. Use an address you'll keep: the footer has a UCLA one, which may stop working after you
graduate.

This is a legal document, so have someone qualified review it before launch.

---

## Order of work

| Phase | What | Why |
|---|---|---|
| 1 | Shared `get_user_from_token`, the refresh fix, Settings screen | The rest builds on these |
| 2 | AI permission | Data is being sent without it now |
| 3 | Account deletion | Self-contained |
| 4 | Report and block, then filters | Largest piece |
| 5 | Policy and support pages | Describes the finished behavior |

Your own TestFlight builds don't need any of this. Inviting outside testers involves an Apple review,
so finish it first.

## Tests

**Backend**
- Deleting a group owner keeps the group and gives it a new owner.
- Deleting a user queues their photos for deletion and leaves no personal data in our database.
- A wrong password deletes nothing.
- Without permission, no AI request is made. Withdrawing it stops the next one.
- Strava workouts never appear in an AI request.
- Blocked users are missing from each other's feed and comments, and can't interact.
- A suspended user gets a 401 from every endpoint that needs a login.

**In the app**
- Every requirement can be found from Settings, and every link opens.
- Deleting an account on one device logs out the others.

## Open questions

1. **Strava in the feed.** Strava's policy (2.3) says its data can only be shown to the person it
   belongs to, but we show Strava workouts in the public feed and count them on leaderboards. Section
   6.1 may allow more for apps under 10,000 users, but it's unclear. Ask Strava, or stop sharing them.
   This affects the web app today.
2. **Strava disconnects.** The policy (7.4) also requires deleting a user's Strava data within 30 days
   of them disconnecting. We keep the workouts.
3. **Minimum age.** We collect birthdays but don't check age. Requiring 13 or older is the simple
   choice, but get advice on it with the privacy policy.
4. **Photos without AI.** Should people who decline be able to post photos after a manual check? This
   spec says no, to keep the first version small.

## Sources

Read on 2026-12-23. Rules change, so check them again before submitting.
- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Offering account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
- [Strava API Policy](https://www.strava.com/legal/api_policy)
