<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Supabase Realtime: every change to shops or prices sends a "changed" broadcast on the public "directory"
 * channel, so open directory pages refresh themselves. Only the table name is sent, never row data, so the
 * tables stay closed to the Data API (RLS without policies). Postgres only; SQLite has no Realtime.
 */
return new class extends Migration
{
    private const TABLES = ['shops', 'price_lists'];

    public function up(): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return;
        }

        DB::unprepared(<<<'SQL'
            CREATE OR REPLACE FUNCTION public.broadcast_directory_change() RETURNS trigger
            LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
            BEGIN
                PERFORM realtime.send(jsonb_build_object('table', TG_TABLE_NAME), 'changed', 'directory', false);
                RETURN NULL;
            END
            $$;
            REVOKE EXECUTE ON FUNCTION public.broadcast_directory_change() FROM public, anon, authenticated;
            SQL);

        foreach (self::TABLES as $table) {
            DB::statement(sprintf(
                'CREATE TRIGGER %1$s_broadcast_change AFTER INSERT OR UPDATE OR DELETE ON public.%1$s '
                .'FOR EACH STATEMENT EXECUTE FUNCTION public.broadcast_directory_change()',
                $table,
            ));
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return;
        }

        foreach (self::TABLES as $table) {
            DB::statement(sprintf('DROP TRIGGER IF EXISTS %1$s_broadcast_change ON public.%1$s', $table));
        }

        DB::statement('DROP FUNCTION IF EXISTS public.broadcast_directory_change()');
    }
};
