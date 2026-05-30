Squash Alembic Migrations

Context: I have multiple alembic migrations in my branch that I want to squash into a single migration.

Instructions:

1. Show me all alembic migration files added in this branch (compared to main)
2. Analyze the net result after applying all migrations in sequence - what tables/columns are created, modified, or deleted?
3. Update the first migration in the sequence to achieve the final net result directly:

   - Remove any intermediate steps that create then delete things
   - Include table renames and column additions that happen in later migrations
   - Update both upgrade() and downgrade() functions
   - Keep the same revision ID and down_revision

4. Delete all subsequent migration files in the sequence
5. Show me the git status to confirm the changes

Expected outcome: One migration file that achieves the same final database state as all the original migrations combined.

When you're done, you'll have to deal with the fact that Alembic is out of sync with the migration revisions, since Alembic thinks some revisions have been applied that in reality don't exist anymore, because they have been squashed into the first one. Present the options to the user and ask how they want to proceed.
