# Oiebet.cc Integration Guide

## Overview

Integrate Crypto Gems Platform with **Oiebet.cc** to provide Premium features as a bonus for Oiebet subscribers!

**Key Feature**: Users who create an account on Oiebet.cc (by clicking on plans) automatically get Premium access to Crypto Gems Platform!

## Quick Summary

- Oiebet members → Get Crypto Gems Premium FREE (worth $19.99/mo)
- Single Sign-On (SSO) with JWT tokens
- Automatic sync of subscription status
- Webhook updates when subscriptions change

## Value for Users

Oiebet members instantly unlock:
- 🤖 AI Agent Chat & Call Support
- ⚡ Real-time market data (no 15-min delay)
- 🔍 Unlimited scanner searches
- ⭐ 5 watchlists with 100 coins each
- 🔔 Advanced alert system
- 📊 Premium charting tools

## How It Works

1. User signs up on **oiebet.cc** and selects a plan
2. After signup, user clicks "Access Crypto Gems Premium"
3. Oiebet redirects to Crypto Gems with JWT token
4. Crypto Gems verifies token and creates/updates account
5. User is automatically signed in with Premium features unlocked
6. AI Agent displays "Oiebet Premium" badge

## Implementation Requirements

### Environment Variables Needed

```env
OIEBET_SECRET_KEY=your-shared-secret-key-here
OIEBET_WEBHOOK_SECRET=your-webhook-secret-here
OIEBET_API_URL=https://oiebet.cc/api
```

### Database Changes

Update column names in `profiles` table:
```sql
ALTER TABLE profiles
  RENAME COLUMN trading_command_user_id TO oiebet_user_id;

ALTER TABLE profiles
  RENAME COLUMN is_trading_command_active TO is_oiebet_active;
```

### Endpoints to Create

1. **SSO Callback**: `apps/web/src/app/auth/oiebet-callback/route.ts`
2. **Webhook Handler**: `apps/web/src/app/api/webhooks/oiebet/route.ts`

## Testing Checklist

- [ ] User can sign up on oiebet.cc
- [ ] "Access Crypto Gems" button works
- [ ] JWT token verified successfully
- [ ] User auto-signed in to Crypto Gems
- [ ] Premium features unlocked
- [ ] AI Agent shows "Oiebet Premium" badge
- [ ] Webhook triggers on subscription changes
- [ ] Free tier restored when subscription cancelled

## Next Steps

1. Share this document with Oiebet development team
2. Agree on JWT secret key (exchange securely)
3. Implement callback and webhook routes
4. Test with staging accounts
5. Deploy to production
6. Monitor for 48 hours
7. Announce to users!

---

For detailed technical implementation, see the full integration guide in the repository.
