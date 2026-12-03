--
-- PostgreSQL database dump
--

\restrict Gy6jpZADuzBKihtCIlP5O2AxXzsZUbmFv5ZjF9u4Ah2XS29KpeMSpIWpUoEh9mP

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

-- Started on 2026-11-30 10:40:58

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

--
-- TOC entry 2 (class 3079 OID 33026)
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- TOC entry 5121 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 220 (class 1259 OID 32769)
-- Name: appeals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.appeals (
    id integer NOT NULL,
    regnumber character varying(30) NOT NULL,
    regdt date DEFAULT CURRENT_DATE NOT NULL,
    categoryid integer NOT NULL,
    parentid integer NOT NULL,
    apptxt text NOT NULL,
    priorityid integer NOT NULL,
    topicid integer NOT NULL,
    employeeid integer
);


ALTER TABLE public.appeals OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 32783)
-- Name: appeals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.appeals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.appeals_id_seq OWNER TO postgres;

--
-- TOC entry 5122 (class 0 OID 0)
-- Dependencies: 221
-- Name: appeals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.appeals_id_seq OWNED BY public.appeals.id;


--
-- TOC entry 222 (class 1259 OID 32784)
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    title character varying(100) NOT NULL,
    description text,
    sdys integer
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 32791)
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categories_id_seq OWNER TO postgres;

--
-- TOC entry 5123 (class 0 OID 0)
-- Dependencies: 223
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- TOC entry 224 (class 1259 OID 32792)
-- Name: employees; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employees (
    id integer NOT NULL,
    lstnm character varying(50) NOT NULL,
    frstnm character varying(50) NOT NULL,
    mddlnm character varying(50),
    birthdt date,
    wrkphone character varying(20),
    accountid integer NOT NULL,
    positionid integer NOT NULL
);


ALTER TABLE public.employees OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 32800)
-- Name: employees_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employees_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employees_id_seq OWNER TO postgres;

--
-- TOC entry 5124 (class 0 OID 0)
-- Dependencies: 225
-- Name: employees_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employees_id_seq OWNED BY public.employees.id;


--
-- TOC entry 226 (class 1259 OID 32801)
-- Name: groups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.groups (
    id integer NOT NULL,
    code character varying(20) NOT NULL,
    title character varying(100) NOT NULL,
    createdyear smallint
);


ALTER TABLE public.groups OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 32807)
-- Name: groups_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.groups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.groups_id_seq OWNER TO postgres;

--
-- TOC entry 5125 (class 0 OID 0)
-- Dependencies: 227
-- Name: groups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.groups_id_seq OWNED BY public.groups.id;


--
-- TOC entry 228 (class 1259 OID 32808)
-- Name: historyapp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.historyapp (
    id integer NOT NULL,
    appealid integer NOT NULL,
    statusid integer NOT NULL,
    changedat timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.historyapp OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 32816)
-- Name: historyapp_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.historyapp_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.historyapp_id_seq OWNER TO postgres;

--
-- TOC entry 5126 (class 0 OID 0)
-- Dependencies: 229
-- Name: historyapp_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.historyapp_id_seq OWNED BY public.historyapp.id;


--
-- TOC entry 230 (class 1259 OID 32817)
-- Name: login; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.login (
    id integer NOT NULL,
    login character varying(50) NOT NULL,
    pass character varying(255) NOT NULL,
    roleid integer NOT NULL
);


ALTER TABLE public.login OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 32824)
-- Name: login_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.login_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.login_id_seq OWNER TO postgres;

--
-- TOC entry 5127 (class 0 OID 0)
-- Dependencies: 231
-- Name: login_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.login_id_seq OWNED BY public.login.id;


--
-- TOC entry 232 (class 1259 OID 32825)
-- Name: messagesapp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.messagesapp (
    id integer NOT NULL,
    appealid integer NOT NULL,
    sentat timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    mtxt text NOT NULL,
    employeeid integer NOT NULL
);


ALTER TABLE public.messagesapp OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 32836)
-- Name: messagesapp_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.messagesapp_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.messagesapp_id_seq OWNER TO postgres;

--
-- TOC entry 5128 (class 0 OID 0)
-- Dependencies: 233
-- Name: messagesapp_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.messagesapp_id_seq OWNED BY public.messagesapp.id;


--
-- TOC entry 234 (class 1259 OID 32837)
-- Name: parents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.parents (
    id integer NOT NULL,
    lstnm character varying(50) NOT NULL,
    frstnm character varying(50) NOT NULL,
    mddlnm character varying(50),
    birthdt date,
    phone character varying(20),
    accountid integer NOT NULL
);


ALTER TABLE public.parents OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 32844)
-- Name: parents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.parents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.parents_id_seq OWNER TO postgres;

--
-- TOC entry 5129 (class 0 OID 0)
-- Dependencies: 235
-- Name: parents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.parents_id_seq OWNED BY public.parents.id;


--
-- TOC entry 236 (class 1259 OID 32845)
-- Name: positions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.positions (
    id integer NOT NULL,
    title character varying(100) NOT NULL
);


ALTER TABLE public.positions OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 32850)
-- Name: positions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.positions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.positions_id_seq OWNER TO postgres;

--
-- TOC entry 5130 (class 0 OID 0)
-- Dependencies: 237
-- Name: positions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.positions_id_seq OWNED BY public.positions.id;


--
-- TOC entry 238 (class 1259 OID 32851)
-- Name: priorities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.priorities (
    id integer NOT NULL,
    title character varying(50) NOT NULL
);


ALTER TABLE public.priorities OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 32856)
-- Name: priorities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.priorities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.priorities_id_seq OWNER TO postgres;

--
-- TOC entry 5131 (class 0 OID 0)
-- Dependencies: 239
-- Name: priorities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.priorities_id_seq OWNED BY public.priorities.id;


--
-- TOC entry 240 (class 1259 OID 32857)
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    cod character varying(30) NOT NULL,
    title character varying(100) NOT NULL,
    description text
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 32865)
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- TOC entry 5132 (class 0 OID 0)
-- Dependencies: 241
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- TOC entry 242 (class 1259 OID 32866)
-- Name: statusesapp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.statusesapp (
    id integer NOT NULL,
    title character varying(50) NOT NULL
);


ALTER TABLE public.statusesapp OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 32871)
-- Name: statusesapp_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.statusesapp_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.statusesapp_id_seq OWNER TO postgres;

--
-- TOC entry 5133 (class 0 OID 0)
-- Dependencies: 243
-- Name: statusesapp_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.statusesapp_id_seq OWNED BY public.statusesapp.id;


--
-- TOC entry 244 (class 1259 OID 32872)
-- Name: stparents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stparents (
    studentid integer NOT NULL,
    parentid integer NOT NULL,
    confirmdt date
);


ALTER TABLE public.stparents OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 32877)
-- Name: students; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.students (
    id integer NOT NULL,
    lstnm character varying(50) NOT NULL,
    frstnm character varying(50) NOT NULL,
    mddlnm character varying(50),
    birthdt date NOT NULL,
    groupid integer NOT NULL
);


ALTER TABLE public.students OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 32885)
-- Name: students_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.students_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.students_id_seq OWNER TO postgres;

--
-- TOC entry 5134 (class 0 OID 0)
-- Dependencies: 246
-- Name: students_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.students_id_seq OWNED BY public.students.id;


--
-- TOC entry 247 (class 1259 OID 32886)
-- Name: topics; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.topics (
    id integer NOT NULL,
    title character varying(150) NOT NULL
);


ALTER TABLE public.topics OWNER TO postgres;

--
-- TOC entry 248 (class 1259 OID 32891)
-- Name: topics_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.topics_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.topics_id_seq OWNER TO postgres;

--
-- TOC entry 5135 (class 0 OID 0)
-- Dependencies: 248
-- Name: topics_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.topics_id_seq OWNED BY public.topics.id;


--
-- TOC entry 4862 (class 2604 OID 32892)
-- Name: appeals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appeals ALTER COLUMN id SET DEFAULT nextval('public.appeals_id_seq'::regclass);


--
-- TOC entry 4864 (class 2604 OID 32893)
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- TOC entry 4865 (class 2604 OID 32894)
-- Name: employees id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees ALTER COLUMN id SET DEFAULT nextval('public.employees_id_seq'::regclass);


--
-- TOC entry 4866 (class 2604 OID 32895)
-- Name: groups id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.groups ALTER COLUMN id SET DEFAULT nextval('public.groups_id_seq'::regclass);


--
-- TOC entry 4867 (class 2604 OID 32896)
-- Name: historyapp id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historyapp ALTER COLUMN id SET DEFAULT nextval('public.historyapp_id_seq'::regclass);


--
-- TOC entry 4869 (class 2604 OID 32897)
-- Name: login id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login ALTER COLUMN id SET DEFAULT nextval('public.login_id_seq'::regclass);


--
-- TOC entry 4870 (class 2604 OID 32898)
-- Name: messagesapp id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messagesapp ALTER COLUMN id SET DEFAULT nextval('public.messagesapp_id_seq'::regclass);


--
-- TOC entry 4872 (class 2604 OID 32899)
-- Name: parents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parents ALTER COLUMN id SET DEFAULT nextval('public.parents_id_seq'::regclass);


--
-- TOC entry 4873 (class 2604 OID 32900)
-- Name: positions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions ALTER COLUMN id SET DEFAULT nextval('public.positions_id_seq'::regclass);


--
-- TOC entry 4874 (class 2604 OID 32901)
-- Name: priorities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.priorities ALTER COLUMN id SET DEFAULT nextval('public.priorities_id_seq'::regclass);


--
-- TOC entry 4875 (class 2604 OID 32902)
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- TOC entry 4876 (class 2604 OID 32903)
-- Name: statusesapp id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.statusesapp ALTER COLUMN id SET DEFAULT nextval('public.statusesapp_id_seq'::regclass);


--
-- TOC entry 4877 (class 2604 OID 32904)
-- Name: students id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students ALTER COLUMN id SET DEFAULT nextval('public.students_id_seq'::regclass);


--
-- TOC entry 4878 (class 2604 OID 32905)
-- Name: topics id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.topics ALTER COLUMN id SET DEFAULT nextval('public.topics_id_seq'::regclass);


--
-- TOC entry 5087 (class 0 OID 32769)
-- Dependencies: 220
-- Data for Name: appeals; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.appeals VALUES (1, '001-2026', '2026-09-03', 1, 1, 'Прошу уточнить, когда будут опубликованы результаты первой контрольной работы по профильной дисциплине. Дочь говорит, что часть группы уже получила оценку, но в личном кабинете результата пока нет.', 2, 1, 1);
INSERT INTO public.appeals VALUES (2, '002-2026', '2026-09-07', 2, 2, 'В электронном журнале отмечены пропуски за 2 и 3 сентября. Сын утверждает, что в эти дни присутствовал на всех занятиях. Подскажите, к кому можно обратиться для проверки отметок.', 3, 3, 2);
INSERT INTO public.appeals VALUES (3, '003-2026', '2026-09-12', 3, 3, 'Подскажите, где можно посмотреть актуальное расписание на следующую неделю. В сообщении группы указана одна аудитория, а в расписании на портале отображается другая.', 2, 4, 2);
INSERT INTO public.appeals VALUES (4, '004-2026', '2026-09-18', 4, 4, 'Необходимо получить справку об обучении сына для предоставления по месту требования. Прошу сообщить, какие сведения нужны для оформления и сколько времени занимает подготовка документа.', 2, 6, 4);
INSERT INTO public.appeals VALUES (5, '005-2026', '2026-09-22', 1, 5, 'Прошу пояснить порядок выставления итоговой оценки за модуль. В электронном журнале отображается текущий балл, но непонятно, учитывается ли самостоятельная работа.', 2, 2, 1);
INSERT INTO public.appeals VALUES (6, '006-2026', '2026-10-01', 5, 6, 'В личном кабинете отображается начисление за следующий период обучения. Хотелось бы уточнить срок оплаты и порядок получения квитанции.', 2, 7, 3);
INSERT INTO public.appeals VALUES (7, '007-2026', '2026-10-05', 3, 7, 'Сыну назначена учебная практика. Прошу уточнить, где будет размещена информация о месте прохождения практики и какие документы необходимо подготовить заранее.', 2, 5, 2);
INSERT INTO public.appeals VALUES (8, '008-2026', '2026-10-11', 2, 8, 'Прошу проверить информацию о посещаемости за прошлую неделю. В журнале появилась отметка об отсутствии на первой паре в четверг, хотя студент утверждает, что опоздания не было.', 3, 3, 3);
INSERT INTO public.appeals VALUES (9, '009-2026', '2026-10-16', 1, 1, 'Подскажите, предусмотрена ли дополнительная консультация по дисциплине перед промежуточной аттестацией и где можно посмотреть график консультаций.', 2, 8, 1);
INSERT INTO public.appeals VALUES (10, '010-2026', '2026-10-23', 3, 8, 'После изменения расписания у дочери возникло наложение двух занятий в электронном расписании. Прошу проверить корректность опубликованного расписания.', 3, 4, 2);
INSERT INTO public.appeals VALUES (11, '011-2026', '2026-11-04', 4, 2, 'Для оформления льготного проездного требуется справка, подтверждающая обучение. Подскажите, можно ли получить её в электронном виде или необходимо прийти лично.', 2, 6, 4);
INSERT INTO public.appeals VALUES (12, '012-2026', '2026-11-12', 6, 6, 'Подскажите, где размещаются объявления о родительских встречах и можно ли получать информацию о них через личный кабинет.', 1, 10, NULL);
INSERT INTO public.appeals VALUES (13, '013-2026', '2026-11-18', 1, 7, 'Прошу сообщить, какие темы необходимо повторить перед контрольной работой по профильной дисциплине. Хотелось бы помочь сыну организовать подготовку.', 2, 1, 3);
INSERT INTO public.appeals VALUES (14, '014-2026', '2026-11-24', 3, 5, 'Уточните, пожалуйста, порядок допуска к пересдаче задолженности и где публикуется расписание консультаций преподавателей.', 3, 8, 1);


--
-- TOC entry 5089 (class 0 OID 32784)
-- Dependencies: 222
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.categories VALUES (1, 'Успеваемость', 'Вопросы по текущим результатам обучения', 2880);
INSERT INTO public.categories VALUES (2, 'Посещаемость', 'Информация о пропусках занятий отсутствия', 1440);
INSERT INTO public.categories VALUES (3, 'Организация обучения', 'Расписание, учебный процесс, практика и аттестация', 2880);
INSERT INTO public.categories VALUES (4, 'Документы', 'Справки, заявления и подтверждение статуса обучающегося', 4320);
INSERT INTO public.categories VALUES (5, 'Оплата обучения', 'Вопросы по договорам и оплате образовательных услуг', 2880);
INSERT INTO public.categories VALUES (6, 'Прочие вопросы', 'Иные вопросы, связанные с обучением', 4320);


--
-- TOC entry 5091 (class 0 OID 32792)
-- Dependencies: 224
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.employees VALUES (1, 'Соколова', 'Марина', 'Андреевна', '1987-04-16', '+7 (495) 434-23-32', 3, 1);
INSERT INTO public.employees VALUES (2, 'Громов', 'Илья', 'Сергеевич', '1991-09-08', '+7 (495) 234-26-37', 4, 2);
INSERT INTO public.employees VALUES (3, 'Воронцова', 'Елена', 'Павловна', '1984-12-02', '+7 (495) 543-20-32', 5, 3);
INSERT INTO public.employees VALUES (4, 'Крылов', 'Денис', 'Олегович', '1993-06-25', '+7 (495) 223-29-31', 6, 4);
INSERT INTO public.employees VALUES (5, 'Кириллов', 'Олег', 'Владимирович', '1990-04-12', '+7 (495) 342-43-43', 1, 2);
INSERT INTO public.employees VALUES (6, 'Антонов', 'Юрий', 'Николаевич', '1993-03-11', '+ 7 (495) 345-54-23', 2, 3);


--
-- TOC entry 5093 (class 0 OID 32801)
-- Dependencies: 226
-- Data for Name: groups; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.groups VALUES (1, 'ПР-24-1', 'Право и организация социального обеспечения', 2024);
INSERT INTO public.groups VALUES (2, 'ЭК-24-1', 'Экономика и бухгалтерский учёт', 2024);
INSERT INTO public.groups VALUES (3, 'ИС-23-2', 'Информационные системы и программирование', 2023);
INSERT INTO public.groups VALUES (4, 'ДИ-23-1', 'Дизайн', 2023);
INSERT INTO public.groups VALUES (5, 'МН-25-1', 'Менеджмент', 2025);


--
-- TOC entry 5095 (class 0 OID 32808)
-- Dependencies: 228
-- Data for Name: historyapp; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.historyapp VALUES (1, 1, 1, '2026-09-03 09:10:00');
INSERT INTO public.historyapp VALUES (2, 1, 3, '2026-09-03 10:00:00');
INSERT INTO public.historyapp VALUES (3, 1, 5, '2026-09-04 10:30:00');
INSERT INTO public.historyapp VALUES (4, 2, 1, '2026-09-07 11:20:00');
INSERT INTO public.historyapp VALUES (5, 2, 3, '2026-09-07 12:00:00');
INSERT INTO public.historyapp VALUES (6, 2, 5, '2026-09-08 12:15:00');
INSERT INTO public.historyapp VALUES (7, 3, 1, '2026-09-12 08:45:00');
INSERT INTO public.historyapp VALUES (8, 3, 3, '2026-09-12 09:30:00');
INSERT INTO public.historyapp VALUES (9, 3, 5, '2026-09-12 15:45:00');
INSERT INTO public.historyapp VALUES (10, 4, 1, '2026-09-18 14:05:00');
INSERT INTO public.historyapp VALUES (11, 4, 3, '2026-09-18 14:40:00');
INSERT INTO public.historyapp VALUES (12, 4, 4, '2026-09-19 09:20:00');
INSERT INTO public.historyapp VALUES (13, 5, 1, '2026-09-22 10:15:00');
INSERT INTO public.historyapp VALUES (14, 5, 3, '2026-09-22 11:00:00');
INSERT INTO public.historyapp VALUES (15, 5, 5, '2026-09-23 11:35:00');
INSERT INTO public.historyapp VALUES (16, 6, 1, '2026-10-01 09:25:00');
INSERT INTO public.historyapp VALUES (17, 6, 3, '2026-10-01 10:10:00');
INSERT INTO public.historyapp VALUES (18, 6, 5, '2026-10-02 14:10:00');
INSERT INTO public.historyapp VALUES (19, 7, 1, '2026-10-05 13:40:00');
INSERT INTO public.historyapp VALUES (20, 7, 3, '2026-10-05 14:20:00');
INSERT INTO public.historyapp VALUES (21, 7, 5, '2026-10-06 16:25:00');
INSERT INTO public.historyapp VALUES (22, 8, 1, '2026-10-11 16:30:00');
INSERT INTO public.historyapp VALUES (23, 8, 3, '2026-10-11 17:00:00');
INSERT INTO public.historyapp VALUES (24, 8, 4, '2026-10-12 10:55:00');
INSERT INTO public.historyapp VALUES (25, 9, 1, '2026-10-16 09:15:00');
INSERT INTO public.historyapp VALUES (26, 9, 3, '2026-10-16 10:00:00');
INSERT INTO public.historyapp VALUES (27, 9, 5, '2026-10-17 13:05:00');
INSERT INTO public.historyapp VALUES (28, 10, 1, '2026-10-23 11:10:00');
INSERT INTO public.historyapp VALUES (29, 10, 3, '2026-10-23 11:45:00');
INSERT INTO public.historyapp VALUES (30, 10, 5, '2026-10-24 09:50:00');
INSERT INTO public.historyapp VALUES (31, 11, 1, '2026-11-04 10:30:00');
INSERT INTO public.historyapp VALUES (32, 11, 3, '2026-11-04 11:15:00');
INSERT INTO public.historyapp VALUES (33, 11, 5, '2026-11-05 12:40:00');
INSERT INTO public.historyapp VALUES (34, 12, 1, '2026-11-12 08:50:00');
INSERT INTO public.historyapp VALUES (35, 12, 2, '2026-11-12 09:00:00');
INSERT INTO public.historyapp VALUES (36, 13, 1, '2026-11-18 12:05:00');
INSERT INTO public.historyapp VALUES (37, 13, 3, '2026-11-18 13:00:00');
INSERT INTO public.historyapp VALUES (38, 13, 5, '2026-11-19 15:15:00');
INSERT INTO public.historyapp VALUES (39, 14, 1, '2026-11-24 09:40:00');
INSERT INTO public.historyapp VALUES (40, 14, 2, '2026-11-24 10:00:00');


--
-- TOC entry 5097 (class 0 OID 32817)
-- Dependencies: 230
-- Data for Name: login; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.login VALUES (1, 'admin', '$2a$12$goGI/fvfm07igb2QjXuH0..oZkDMhG94GaJvAtUILfjagT1COyS6O', 4);
INSERT INTO public.login VALUES (2, 'boss', '$2a$12$TZb3AiRae44p1HQSBmqXl.9juGbUmD6Z/sT5nbMvxeimiGBSANShi', 3);
INSERT INTO public.login VALUES (3, 'employ', '$2a$12$a6ypXtt3.G7haMzC6VUBrOPBYpLXL8LB2hDAnHYxbChK0/KLiTADy', 2);
INSERT INTO public.login VALUES (4, 'employ1', '$2a$12$RCF2J9SWaqxTd2AMCLBqE.6t5CdiL0L1MrMo37W/bDfokaEM/QK.S', 2);
INSERT INTO public.login VALUES (5, 'employ2', '$2a$12$FR0/JTWa9kLmagIzsWVr6eNQe/Y4zy0JMT4qyoVENR1MRpsWXv2dm', 2);
INSERT INTO public.login VALUES (6, 'employ3', '$2a$12$qs841cvtRZrF3QiNcL2IyOjbNr1zJJNvNAxaO4iA1PDfbicuX4uSW', 2);
INSERT INTO public.login VALUES (7, 'parents', '$2a$12$GO5YcG5U7T98JhT2iNwcn.IJtY.whA6YrwCSkjSHgJWL1/thTO3pK', 1);
INSERT INTO public.login VALUES (8, 'parents1', '$2a$12$mjkVXgYo1lpP3.gXoYWDS.RJi/TauS5NxP1w5NpXBFJ9a/CTnz7O2', 1);
INSERT INTO public.login VALUES (9, 'parents2', '$2a$12$Wn.rsP/ln2Uok9box49uy.BUZHjAnW8oxn8VBkEYjOxlZpguaz3Xm', 1);
INSERT INTO public.login VALUES (10, 'parents3', '$2a$12$toudrNeSrz6uItEdQ5o7qOEh7T41XQ3hi9zRHbsEujzqWjdWm.JTC', 1);
INSERT INTO public.login VALUES (11, 'parents4', '$2a$12$EQRFLRC7C9hqlk/IJCGu..mctd740ukfoebExXjVBchJ5vfVJDMSa', 1);
INSERT INTO public.login VALUES (12, 'parents5', '$2a$12$RaQpfmrvkqEdKuI6RkkRBepWtwb85amvcgZg8v4msn7BJxnhC0muG', 1);
INSERT INTO public.login VALUES (13, 'parents6', '$2a$12$WYch8TyPfIcsCdBo4vbuJONNjasdN1DSaKBpLOS71bKl5HHyyLvKW', 1);
INSERT INTO public.login VALUES (14, 'parents7', '$2a$12$WPASpUtTSPwjXXkp.UfMUegJEI.kUH7DzdMq36wqsM.6Ll6PVV29W', 1);


--
-- TOC entry 5099 (class 0 OID 32825)
-- Dependencies: 232
-- Data for Name: messagesapp; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.messagesapp VALUES (1, 1, '2026-09-04 10:25:00', 'Результаты контрольной работы будут внесены преподавателем после проверки всех работ. Рекомендуем повторно проверить электронный журнал в конце недели.', 1);
INSERT INTO public.messagesapp VALUES (2, 2, '2026-09-08 12:10:00', 'Обращение передано куратору группы для сверки с журналом посещаемости. После проверки информация будет уточнена.', 2);
INSERT INTO public.messagesapp VALUES (3, 3, '2026-09-12 15:40:00', 'Актуальное расписание размещается в электронном кабинете. Информация по аудиториям уточняется учебной частью; ориентироваться следует на последнюю опубликованную версию.', 2);
INSERT INTO public.messagesapp VALUES (4, 4, '2026-09-19 09:15:00', 'Для подготовки справки необходимо указать ФИО обучающегося и назначение документа. Запрос принят, о готовности сообщим дополнительно.', 4);
INSERT INTO public.messagesapp VALUES (5, 5, '2026-09-23 11:30:00', 'Итоговый результат формируется с учётом текущих контрольных мероприятий и самостоятельной работы. Подробные критерии можно уточнить у преподавателя дисциплины.', 1);
INSERT INTO public.messagesapp VALUES (6, 6, '2026-10-02 14:05:00', 'Информация о сроках оплаты и формировании квитанции доступна в личном кабинете. По вопросам начислений можно обратиться в финансовую службу университета.', 3);
INSERT INTO public.messagesapp VALUES (7, 7, '2026-10-06 16:20:00', 'Сведения о местах практики и перечень необходимых документов будут опубликованы куратором группы перед началом практики.', 2);
INSERT INTO public.messagesapp VALUES (8, 8, '2026-10-12 10:50:00', 'Данные о посещаемости направлены на проверку ответственному сотруднику. После сверки журнала будет внесено уточнение.', 3);
INSERT INTO public.messagesapp VALUES (9, 9, '2026-10-17 13:00:00', 'График консультаций формируется преподавателем и размещается в электронном кабинете группы. Информацию также можно уточнить у куратора.', 1);
INSERT INTO public.messagesapp VALUES (10, 10, '2026-10-24 09:45:00', 'Информация о наложении занятий передана в учебную часть для проверки расписания. После уточнения будет опубликована корректная версия.', 2);
INSERT INTO public.messagesapp VALUES (11, 11, '2026-11-05 12:35:00', 'Справку об обучении можно запросить через учебную часть. В обращении необходимо указать назначение документа и предпочтительный способ получения.', 4);
INSERT INTO public.messagesapp VALUES (12, 13, '2026-11-19 15:10:00', 'Перечень тем для подготовки можно получить у преподавателя дисциплины. Дополнительные консультации будут отражены в расписании группы.', 3);


--
-- TOC entry 5101 (class 0 OID 32837)
-- Dependencies: 234
-- Data for Name: parents; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.parents VALUES (1, 'Миронова', 'Ольга', 'Викторовна', '1981-03-14', '+7 (916) 240-18-31', 7);
INSERT INTO public.parents VALUES (2, 'Беляев', 'Андрей', 'Игоревич', '1978-11-27', '+7 (903) 518-42-06', 8);
INSERT INTO public.parents VALUES (3, 'Кузнецова', 'Наталья', 'Олеговна', '1985-07-09', '+7 (926) 731-05-44', 9);
INSERT INTO public.parents VALUES (4, 'Фёдоров', 'Сергей', 'Михайлович', '1976-02-19', '+7 (985) 602-17-53', 10);
INSERT INTO public.parents VALUES (5, 'Орлова', 'Екатерина', 'Дмитриевна', '1983-10-30', '+7 (916) 844-29-12', 11);
INSERT INTO public.parents VALUES (6, 'Захаров', 'Павел', 'Романович', '1980-05-22', '+7 (925) 317-60-28', 12);
INSERT INTO public.parents VALUES (7, 'Гусева', 'Ирина', 'Валерьевна', '1979-08-11', '+7 (903) 456-91-07', 13);
INSERT INTO public.parents VALUES (8, 'Тихонов', 'Максим', 'Алексеевич', '1986-01-05', '+7 (977) 208-73-65', 14);


--
-- TOC entry 5103 (class 0 OID 32845)
-- Dependencies: 236
-- Data for Name: positions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.positions VALUES (1, 'Специалист учебной части');
INSERT INTO public.positions VALUES (2, 'Куратор учебных групп');
INSERT INTO public.positions VALUES (3, 'Специалист по работе с обучающимися');
INSERT INTO public.positions VALUES (4, 'Секретарь колледжа');


--
-- TOC entry 5105 (class 0 OID 32851)
-- Dependencies: 238
-- Data for Name: priorities; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.priorities VALUES (1, 'Низкий');
INSERT INTO public.priorities VALUES (2, 'Обычный');
INSERT INTO public.priorities VALUES (3, 'Высокий');
INSERT INTO public.priorities VALUES (4, 'Срочный');


--
-- TOC entry 5107 (class 0 OID 32857)
-- Dependencies: 240
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.roles VALUES (1, 'PARENT', 'Родитель', 'Подача обращений и просмотр ответов по своим детям');
INSERT INTO public.roles VALUES (2, 'EMPLOYEE', 'Сотрудник', 'Регистрация и обработка обращений родителей');
INSERT INTO public.roles VALUES (3, 'MANAGER', 'Руководитель', 'Контроль обработки обращений и просмотр отчётности');
INSERT INTO public.roles VALUES (4, 'ADMIN', 'Администратор', 'Управление учётными записями и настройками системы');


--
-- TOC entry 5109 (class 0 OID 32866)
-- Dependencies: 242
-- Data for Name: statusesapp; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.statusesapp VALUES (1, 'Новое');
INSERT INTO public.statusesapp VALUES (2, 'Зарегистрировано');
INSERT INTO public.statusesapp VALUES (3, 'В работе');
INSERT INTO public.statusesapp VALUES (4, 'Ожидает уточнения');
INSERT INTO public.statusesapp VALUES (5, 'Рассмотрено');
INSERT INTO public.statusesapp VALUES (6, 'Закрыто');


--
-- TOC entry 5111 (class 0 OID 32872)
-- Dependencies: 244
-- Data for Name: stparents; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.stparents VALUES (1, 1, '2026-08-20');
INSERT INTO public.stparents VALUES (2, 1, '2026-08-20');
INSERT INTO public.stparents VALUES (3, 2, '2026-08-21');
INSERT INTO public.stparents VALUES (4, 3, '2026-08-22');
INSERT INTO public.stparents VALUES (5, 4, '2026-08-22');
INSERT INTO public.stparents VALUES (6, 5, '2026-08-23');
INSERT INTO public.stparents VALUES (7, 6, '2026-08-24');
INSERT INTO public.stparents VALUES (8, 7, '2026-08-24');
INSERT INTO public.stparents VALUES (9, 8, '2026-08-25');
INSERT INTO public.stparents VALUES (10, 8, '2026-08-25');


--
-- TOC entry 5112 (class 0 OID 32877)
-- Dependencies: 245
-- Data for Name: students; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.students VALUES (1, 'Миронова', 'Анастасия', 'Ильинична', '2008-02-17', 1);
INSERT INTO public.students VALUES (2, 'Миронов', 'Кирилл', 'Ильич', '2009-09-03', 2);
INSERT INTO public.students VALUES (3, 'Беляев', 'Артём', 'Андреевич', '2007-12-21', 3);
INSERT INTO public.students VALUES (4, 'Кузнецова', 'Полина', 'Максимовна', '2008-06-12', 4);
INSERT INTO public.students VALUES (5, 'Фёдоров', 'Егор', 'Сергеевич', '2007-04-28', 1);
INSERT INTO public.students VALUES (6, 'Орлова', 'Варвара', 'Никитична', '2008-11-06', 5);
INSERT INTO public.students VALUES (7, 'Захаров', 'Матвей', 'Павлович', '2007-08-15', 3);
INSERT INTO public.students VALUES (8, 'Гусева', 'Софья', 'Артёмовна', '2008-03-25', 2);
INSERT INTO public.students VALUES (9, 'Тихонов', 'Даниил', 'Максимович', '2007-10-09', 4);
INSERT INTO public.students VALUES (10, 'Тихонова', 'Алиса', 'Максимовна', '2009-01-19', 1);


--
-- TOC entry 5114 (class 0 OID 32886)
-- Dependencies: 247
-- Data for Name: topics; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.topics VALUES (1, 'Текущая успеваемость');
INSERT INTO public.topics VALUES (2, 'Результаты промежуточной аттестации');
INSERT INTO public.topics VALUES (3, 'Пропуски занятий');
INSERT INTO public.topics VALUES (4, 'Расписание занятий');
INSERT INTO public.topics VALUES (5, 'Прохождение учебной практики');
INSERT INTO public.topics VALUES (6, 'Получение справки об обучении');
INSERT INTO public.topics VALUES (7, 'Сроки и порядок оплаты');
INSERT INTO public.topics VALUES (8, 'Пересдача задолженности');
INSERT INTO public.topics VALUES (9, 'Доступ к учебным материалам');
INSERT INTO public.topics VALUES (10, 'Организационные вопросы');


--
-- TOC entry 5136 (class 0 OID 0)
-- Dependencies: 221
-- Name: appeals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.appeals_id_seq', 14, true);


--
-- TOC entry 5137 (class 0 OID 0)
-- Dependencies: 223
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_id_seq', 6, true);


--
-- TOC entry 5138 (class 0 OID 0)
-- Dependencies: 225
-- Name: employees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employees_id_seq', 6, true);


--
-- TOC entry 5139 (class 0 OID 0)
-- Dependencies: 227
-- Name: groups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.groups_id_seq', 5, true);


--
-- TOC entry 5140 (class 0 OID 0)
-- Dependencies: 229
-- Name: historyapp_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.historyapp_id_seq', 40, true);


--
-- TOC entry 5141 (class 0 OID 0)
-- Dependencies: 231
-- Name: login_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.login_id_seq', 14, true);


--
-- TOC entry 5142 (class 0 OID 0)
-- Dependencies: 233
-- Name: messagesapp_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.messagesapp_id_seq', 12, true);


--
-- TOC entry 5143 (class 0 OID 0)
-- Dependencies: 235
-- Name: parents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.parents_id_seq', 8, true);


--
-- TOC entry 5144 (class 0 OID 0)
-- Dependencies: 237
-- Name: positions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.positions_id_seq', 4, true);


--
-- TOC entry 5145 (class 0 OID 0)
-- Dependencies: 239
-- Name: priorities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.priorities_id_seq', 4, true);


--
-- TOC entry 5146 (class 0 OID 0)
-- Dependencies: 241
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 4, true);


--
-- TOC entry 5147 (class 0 OID 0)
-- Dependencies: 243
-- Name: statusesapp_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.statusesapp_id_seq', 6, true);


--
-- TOC entry 5148 (class 0 OID 0)
-- Dependencies: 246
-- Name: students_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.students_id_seq', 10, true);


--
-- TOC entry 5149 (class 0 OID 0)
-- Dependencies: 248
-- Name: topics_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.topics_id_seq', 10, true);


--
-- TOC entry 4880 (class 2606 OID 32907)
-- Name: appeals appeals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appeals
    ADD CONSTRAINT appeals_pkey PRIMARY KEY (id);


--
-- TOC entry 4884 (class 2606 OID 32909)
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- TOC entry 4886 (class 2606 OID 32911)
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (id);


--
-- TOC entry 4888 (class 2606 OID 32913)
-- Name: groups groups_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.groups
    ADD CONSTRAINT groups_code_key UNIQUE (code);


--
-- TOC entry 4890 (class 2606 OID 32915)
-- Name: groups groups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.groups
    ADD CONSTRAINT groups_pkey PRIMARY KEY (id);


--
-- TOC entry 4892 (class 2606 OID 32917)
-- Name: historyapp historyapp_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historyapp
    ADD CONSTRAINT historyapp_pkey PRIMARY KEY (id);


--
-- TOC entry 4896 (class 2606 OID 32919)
-- Name: login login_login_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login
    ADD CONSTRAINT login_login_key UNIQUE (login);


--
-- TOC entry 4898 (class 2606 OID 32921)
-- Name: login login_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login
    ADD CONSTRAINT login_pkey PRIMARY KEY (id);


--
-- TOC entry 4901 (class 2606 OID 32923)
-- Name: messagesapp messagesapp_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messagesapp
    ADD CONSTRAINT messagesapp_pkey PRIMARY KEY (id);


--
-- TOC entry 4903 (class 2606 OID 32925)
-- Name: parents parents_accountid_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parents
    ADD CONSTRAINT parents_accountid_key UNIQUE (accountid);


--
-- TOC entry 4905 (class 2606 OID 32927)
-- Name: parents parents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parents
    ADD CONSTRAINT parents_pkey PRIMARY KEY (id);


--
-- TOC entry 4907 (class 2606 OID 32929)
-- Name: positions positions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_pkey PRIMARY KEY (id);


--
-- TOC entry 4909 (class 2606 OID 32931)
-- Name: positions positions_title_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_title_key UNIQUE (title);


--
-- TOC entry 4911 (class 2606 OID 32933)
-- Name: priorities priorities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.priorities
    ADD CONSTRAINT priorities_pkey PRIMARY KEY (id);


--
-- TOC entry 4913 (class 2606 OID 32935)
-- Name: roles roles_cod_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_cod_key UNIQUE (cod);


--
-- TOC entry 4915 (class 2606 OID 32937)
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- TOC entry 4917 (class 2606 OID 32939)
-- Name: statusesapp statusesapp_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.statusesapp
    ADD CONSTRAINT statusesapp_pkey PRIMARY KEY (id);


--
-- TOC entry 4919 (class 2606 OID 32941)
-- Name: stparents stparents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stparents
    ADD CONSTRAINT stparents_pkey PRIMARY KEY (studentid, parentid);


--
-- TOC entry 4921 (class 2606 OID 32943)
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- TOC entry 4923 (class 2606 OID 32945)
-- Name: topics topics_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.topics
    ADD CONSTRAINT topics_pkey PRIMARY KEY (id);


--
-- TOC entry 4881 (class 1259 OID 33066)
-- Name: idx_app_employeeid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_app_employeeid ON public.appeals USING btree (employeeid);


--
-- TOC entry 4882 (class 1259 OID 33065)
-- Name: idx_app_parentid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_app_parentid ON public.appeals USING btree (parentid);


--
-- TOC entry 4893 (class 1259 OID 33069)
-- Name: idx_histapp_appealid_dt; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_histapp_appealid_dt ON public.historyapp USING btree (appealid, changedat DESC);


--
-- TOC entry 4894 (class 1259 OID 33064)
-- Name: idx_login_login; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_login_login ON public.login USING btree (login);


--
-- TOC entry 4899 (class 1259 OID 33068)
-- Name: idx_messapp_appealid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_messapp_appealid ON public.messagesapp USING btree (appealid);


--
-- TOC entry 4924 (class 2606 OID 32946)
-- Name: appeals appeals_categoryid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appeals
    ADD CONSTRAINT appeals_categoryid_fkey FOREIGN KEY (categoryid) REFERENCES public.categories(id);


--
-- TOC entry 4925 (class 2606 OID 32951)
-- Name: appeals appeals_employeeid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appeals
    ADD CONSTRAINT appeals_employeeid_fkey FOREIGN KEY (employeeid) REFERENCES public.employees(id);


--
-- TOC entry 4926 (class 2606 OID 32956)
-- Name: appeals appeals_parentid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appeals
    ADD CONSTRAINT appeals_parentid_fkey FOREIGN KEY (parentid) REFERENCES public.parents(id);


--
-- TOC entry 4927 (class 2606 OID 32961)
-- Name: appeals appeals_priorityid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appeals
    ADD CONSTRAINT appeals_priorityid_fkey FOREIGN KEY (priorityid) REFERENCES public.priorities(id);


--
-- TOC entry 4928 (class 2606 OID 32966)
-- Name: appeals appeals_topicid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appeals
    ADD CONSTRAINT appeals_topicid_fkey FOREIGN KEY (topicid) REFERENCES public.topics(id);


--
-- TOC entry 4929 (class 2606 OID 32971)
-- Name: employees employees_accountid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_accountid_fkey FOREIGN KEY (accountid) REFERENCES public.login(id);


--
-- TOC entry 4930 (class 2606 OID 32976)
-- Name: employees employees_positionid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_positionid_fkey FOREIGN KEY (positionid) REFERENCES public.positions(id);


--
-- TOC entry 4931 (class 2606 OID 32981)
-- Name: historyapp historyapp_appealid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historyapp
    ADD CONSTRAINT historyapp_appealid_fkey FOREIGN KEY (appealid) REFERENCES public.appeals(id);


--
-- TOC entry 4932 (class 2606 OID 32986)
-- Name: historyapp historyapp_statusid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historyapp
    ADD CONSTRAINT historyapp_statusid_fkey FOREIGN KEY (statusid) REFERENCES public.statusesapp(id);


--
-- TOC entry 4933 (class 2606 OID 32991)
-- Name: login login_roleid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login
    ADD CONSTRAINT login_roleid_fkey FOREIGN KEY (roleid) REFERENCES public.roles(id);


--
-- TOC entry 4934 (class 2606 OID 32996)
-- Name: messagesapp messagesapp_appealid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messagesapp
    ADD CONSTRAINT messagesapp_appealid_fkey FOREIGN KEY (appealid) REFERENCES public.appeals(id);


--
-- TOC entry 4935 (class 2606 OID 33001)
-- Name: messagesapp messagesapp_employeeid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messagesapp
    ADD CONSTRAINT messagesapp_employeeid_fkey FOREIGN KEY (employeeid) REFERENCES public.employees(id);


--
-- TOC entry 4936 (class 2606 OID 33006)
-- Name: parents parents_accountid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parents
    ADD CONSTRAINT parents_accountid_fkey FOREIGN KEY (accountid) REFERENCES public.login(id);


--
-- TOC entry 4937 (class 2606 OID 33011)
-- Name: stparents stparents_parentid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stparents
    ADD CONSTRAINT stparents_parentid_fkey FOREIGN KEY (parentid) REFERENCES public.parents(id);


--
-- TOC entry 4938 (class 2606 OID 33016)
-- Name: stparents stparents_studentid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stparents
    ADD CONSTRAINT stparents_studentid_fkey FOREIGN KEY (studentid) REFERENCES public.students(id);


--
-- TOC entry 4939 (class 2606 OID 33021)
-- Name: students students_groupid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_groupid_fkey FOREIGN KEY (groupid) REFERENCES public.groups(id);


-- Completed on 2026-11-30 10:40:58

--
-- PostgreSQL database dump complete
--

\unrestrict Gy6jpZADuzBKihtCIlP5O2AxXzsZUbmFv5ZjF9u4Ah2XS29KpeMSpIWpUoEh9mP

