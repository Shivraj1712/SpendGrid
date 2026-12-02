\restrict dbmate

-- Dumped from database version 17.12 (82f091e)
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: expenses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.expenses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    title text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    category text DEFAULT 'others'::text NOT NULL,
    amount bigint NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone,
    CONSTRAINT expenses_amount_check CHECK ((amount > 0)),
    CONSTRAINT expenses_title_check CHECK (((length(TRIM(BOTH FROM title)) > 0) AND (length(title) < 100)))
);
ALTER TABLE ONLY public.expenses ALTER COLUMN id SET (pg_attver=36071832);
ALTER TABLE ONLY public.expenses ALTER COLUMN user_id SET (pg_attver=36071832);
ALTER TABLE ONLY public.expenses ALTER COLUMN title SET (pg_attver=36071832);
ALTER TABLE ONLY public.expenses ALTER COLUMN description SET (pg_attver=36071832);
ALTER TABLE ONLY public.expenses ALTER COLUMN category SET (pg_attver=36071832);
ALTER TABLE ONLY public.expenses ALTER COLUMN amount SET (pg_attver=36071832);
ALTER TABLE ONLY public.expenses ALTER COLUMN created_at SET (pg_attver=36071832);
ALTER TABLE ONLY public.expenses ALTER COLUMN updated_at SET (pg_attver=36071832);


--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schema_migrations (
    version character varying NOT NULL
);
ALTER TABLE ONLY public.schema_migrations ALTER COLUMN version SET (pg_attver=36035592);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone,
    CONSTRAINT users_email_check CHECK ((length(TRIM(BOTH FROM email)) > 0)),
    CONSTRAINT users_name_check CHECK ((length(TRIM(BOTH FROM name)) > 0))
);
ALTER TABLE ONLY public.users ALTER COLUMN id SET (pg_attver=36049616);
ALTER TABLE ONLY public.users ALTER COLUMN name SET (pg_attver=36049616);
ALTER TABLE ONLY public.users ALTER COLUMN email SET (pg_attver=36049616);
ALTER TABLE ONLY public.users ALTER COLUMN password_hash SET (pg_attver=36049616);
ALTER TABLE ONLY public.users ALTER COLUMN created_at SET (pg_attver=36049616);
ALTER TABLE ONLY public.users ALTER COLUMN updated_at SET (pg_attver=36049616);


--
-- Name: expenses expenses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_expense_userid_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_expense_userid_category ON public.expenses USING btree (user_id, category);


--
-- Name: idx_expense_userid_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_expense_userid_created_at ON public.expenses USING btree (user_id, created_at DESC);


--
-- Name: expenses expenses_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict dbmate


--
-- Dbmate schema migrations
--

INSERT INTO public.schema_migrations (version) VALUES
    ('20261128120101');
