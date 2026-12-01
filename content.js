// Konten Lancar. Semua kalimat dan soal ditulis sendiri (bukan salinan app lain).
// Format pelajaran:
//   s: [[english, indonesia, [urutan lain yang juga benar]?], ...]  -> kalimat
//   v: [[english, indonesia], ...]                                   -> kosakata (soal cocokkan)
//   f: [[soal, [pilihan], indeksBenar, penjelasan], ...]             -> grammar isi titik-titik
var LANCAR_CONTENT = (function () {
  const UNITS = [
    {
      title: 'Sapaan & perkenalan',
      note: 'Pakai <b>am</b> untuk I, <b>is</b> untuk he/she/it, <b>are</b> untuk you/we/they. Contoh: <i>I am a student. She is my friend. They are from Lampung.</i> Kepemilikan: my, your, his, her, our, their.',
      lessons: [
        {
          title: 'Halo!',
          s: [
            ['Hello, my name is Rina.', 'Halo, nama saya Rina.'],
            ['Nice to meet you.', 'Senang bertemu denganmu.'],
            ['How are you?', 'Apa kabar?'],
            ['I am fine, thank you.', 'Saya baik, terima kasih.'],
            ['Good morning, everyone.', 'Selamat pagi, semuanya.'],
          ],
          v: [['hello', 'halo'], ['name', 'nama'], ['morning', 'pagi'], ['thank you', 'terima kasih'], ['friend', 'teman']],
          f: [
            ['My name ___ Budi.', ['is', 'am', 'are'], 0, "Subjek 'my name' itu tunggal (orang ketiga), jadi pakai 'is'."],
            ['___ are you? — I am fine.', ['How', 'What', 'Who'], 0, "'How are you?' menanyakan keadaan, artinya 'Apa kabar?'."],
          ],
        },
        {
          title: 'Asal & pekerjaan',
          s: [
            ['I am a student.', 'Saya seorang mahasiswa.'],
            ['She is from Lampung.', 'Dia berasal dari Lampung.'],
            ['Are you a teacher?', 'Apakah kamu seorang guru?'],
            ['We are not tired.', 'Kami tidak lelah.'],
            ['They are my classmates.', 'Mereka teman sekelas saya.'],
          ],
          v: [['student', 'mahasiswa'], ['teacher', 'guru'], ['tired', 'lelah'], ['from', 'dari'], ['classmate', 'teman sekelas']],
          f: [
            ['They ___ from Bandung.', ['are', 'is', 'am'], 0, "'They' (mereka) selalu berpasangan dengan 'are'."],
            ['I ___ not a doctor.', ['am', 'is', 'are'], 0, "'I' selalu berpasangan dengan 'am'."],
          ],
        },
        {
          title: 'Punya siapa?',
          s: [
            ['This is my book.', 'Ini buku saya.'],
            ['That is her bag.', 'Itu tasnya.'],
            ['His phone is new.', 'Ponselnya baru.'],
            ['Our class is on the second floor.', 'Kelas kami ada di lantai dua.'],
            ['Where is your house?', 'Di mana rumahmu?'],
          ],
          v: [['book', 'buku'], ['bag', 'tas'], ['phone', 'ponsel'], ['house', 'rumah'], ['floor', 'lantai']],
          f: [
            ['This is ___ laptop. I bought it yesterday.', ['my', 'I', 'me'], 0, 'Kepemilikan pakai possessive adjective: my, your, his, her, our, their.'],
            ['Sarah and Tom love ___ dog.', ['their', 'they', 'them'], 0, "Milik mereka = 'their'."],
          ],
        },
      ],
    },
    {
      title: 'Kegiatan sehari-hari',
      note: 'Simple present untuk kebiasaan. Untuk he/she/it, kata kerja ditambah <b>-s/-es</b>: <i>She works. He goes.</i> Kalimat negatif dan tanya pakai <b>do/does</b> + kata kerja dasar: <i>He does not drink coffee. Do you play football?</i> Adverb frekuensi (always, usually, never) ditaruh sebelum kata kerja, tapi sesudah <b>to be</b>.',
      lessons: [
        {
          title: 'Rutinitas pagi',
          s: [
            ['I wake up at five every morning.', 'Saya bangun jam lima setiap pagi.', ['Every morning I wake up at five']],
            ['She drinks tea before class.', 'Dia minum teh sebelum kelas.'],
            ['We take the bus to campus.', 'Kami naik bus ke kampus.'],
            ['He usually eats breakfast at home.', 'Dia biasanya sarapan di rumah.'],
            ['My father reads the newspaper.', 'Ayah saya membaca koran.'],
          ],
          v: [['wake up', 'bangun'], ['breakfast', 'sarapan'], ['usually', 'biasanya'], ['newspaper', 'koran'], ['before', 'sebelum']],
          f: [
            ['She ___ to campus by motorbike.', ['goes', 'go', 'going'], 0, "Subjek 'she' + simple present → kata kerja ditambah -es: goes."],
            ['My brother ___ coffee every day.', ['drinks', 'drink', 'drinking'], 0, "'My brother' = he → drinks."],
          ],
        },
        {
          title: 'Suka & tidak suka',
          s: [
            ['I like spicy food.', 'Saya suka makanan pedas.'],
            ['He does not like cold weather.', 'Dia tidak suka cuaca dingin.'],
            ['Do you play football?', 'Apakah kamu bermain sepak bola?'],
            ['My sister loves cats.', 'Saudara perempuan saya sangat suka kucing.'],
            ['We watch movies on Sunday.', 'Kami menonton film pada hari Minggu.', ['On Sunday we watch movies']],
          ],
          v: [['spicy', 'pedas'], ['weather', 'cuaca'], ['cat', 'kucing'], ['movie', 'film'], ['Sunday', 'hari Minggu']],
          f: [
            ['He ___ not eat meat.', ['does', 'do', 'is'], 0, 'Negatif untuk he/she/it: does not + kata kerja dasar.'],
            ['___ they live near here?', ['Do', 'Does', 'Are'], 0, 'Pertanyaan simple present untuk they: Do + subjek + kata kerja dasar.'],
          ],
        },
        {
          title: 'Seberapa sering?',
          s: [
            ['I always do my homework at night.', 'Saya selalu mengerjakan PR di malam hari.', ['At night I always do my homework']],
            ['She never comes late.', 'Dia tidak pernah datang terlambat.'],
            ['We sometimes cook together.', 'Kami kadang-kadang memasak bersama.', ['Sometimes we cook together']],
            ['How often do you exercise?', 'Seberapa sering kamu berolahraga?'],
            ['He goes to the gym twice a week.', 'Dia pergi ke gym dua kali seminggu.', ['Twice a week he goes to the gym']],
          ],
          v: [['always', 'selalu'], ['never', 'tidak pernah'], ['sometimes', 'kadang-kadang'], ['twice', 'dua kali'], ['late', 'terlambat']],
          f: [
            ['She ___ late for class.', ['is never', 'never is', 'never'], 0, "Adverb frekuensi ditaruh SETELAH 'to be' (is never), tapi SEBELUM kata kerja biasa (never comes)."],
            ['I ___ breakfast at seven.', ['usually have', 'have usually', 'usually having'], 0, 'Adverb frekuensi ditaruh sebelum kata kerja utama: usually have.'],
          ],
        },
      ],
    },
    {
      title: 'Di kampus',
      note: 'Present continuous (<b>am/is/are + -ing</b>) untuk yang sedang terjadi: <i>I am studying.</i> <b>There is</b> untuk satu benda, <b>there are</b> untuk banyak. Preposisi waktu: <b>at</b> + jam, <b>on</b> + hari, <b>in</b> + bulan/tahun.',
      lessons: [
        {
          title: 'Lagi ngapain?',
          s: [
            ['I am studying for an exam.', 'Saya sedang belajar untuk ujian.'],
            ['The lecturer is explaining the lesson.', 'Dosen sedang menjelaskan pelajaran.'],
            ['Are you listening to me?', 'Apakah kamu mendengarkan saya?'],
            ['They are working in the lab.', 'Mereka sedang bekerja di lab.'],
            ['It is raining outside.', 'Di luar sedang hujan.'],
          ],
          v: [['exam', 'ujian'], ['lecturer', 'dosen'], ['laboratory', 'laboratorium'], ['outside', 'di luar'], ['rain', 'hujan']],
          f: [
            ['Look! The students ___ a robot.', ['are building', 'build', 'builds'], 0, "'Look!' menandakan sedang terjadi sekarang → present continuous."],
            ['Please be quiet. I ___ on the phone.', ['am talking', 'talk', 'talks'], 0, 'Sedang terjadi saat ini → am + talking.'],
          ],
        },
        {
          title: 'Ada apa di kampus?',
          s: [
            ['There is a library near the canteen.', 'Ada perpustakaan di dekat kantin.'],
            ['There are many students in the hall.', 'Ada banyak mahasiswa di aula.'],
            ['Is there a printer in this room?', 'Apakah ada printer di ruangan ini?'],
            ['There are no chairs in the classroom.', 'Tidak ada kursi di ruang kelas.'],
            ['The mosque is next to the parking lot.', 'Masjid berada di sebelah tempat parkir.'],
          ],
          v: [['library', 'perpustakaan'], ['canteen', 'kantin'], ['chair', 'kursi'], ['near', 'dekat'], ['next to', 'di sebelah']],
          f: [
            ['There ___ two computers on the desk.', ['are', 'is', 'be'], 0, 'Benda jamak (two computers) → there are.'],
            ['There ___ a cat under the table.', ['is', 'are', 'have'], 0, 'Satu benda (a cat) → there is.'],
          ],
        },
        {
          title: 'Di mana & kapan?',
          s: [
            ['My keys are on the table.', 'Kunci saya ada di atas meja.'],
            ['The cat is under the bed.', 'Kucingnya ada di bawah tempat tidur.'],
            ["Let's meet in front of the gate.", 'Ayo bertemu di depan gerbang.'],
            ['The class starts at eight.', 'Kelas dimulai jam delapan.'],
            ['My birthday is in March.', 'Ulang tahun saya di bulan Maret.'],
          ],
          v: [['key', 'kunci'], ['under', 'di bawah'], ['in front of', 'di depan'], ['gate', 'gerbang'], ['table', 'meja']],
          f: [
            ['The meeting is ___ Monday.', ['on', 'in', 'at'], 0, "Hari pakai 'on' (on Monday), bulan/tahun pakai 'in', jam pakai 'at'."],
            ['See you ___ 7 p.m.', ['at', 'on', 'in'], 0, "Jam pakai 'at'."],
          ],
        },
      ],
    },
    {
      title: 'Cerita masa lalu',
      note: 'Simple past untuk kejadian yang sudah selesai: kata kerja + <b>-ed</b> (worked, studied) atau bentuk tidak beraturan (go → <b>went</b>, eat → <b>ate</b>, buy → <b>bought</b>). Negatif dan tanya pakai <b>did</b> + kata kerja dasar: <i>I did not go. Did you see it?</i>',
      lessons: [
        {
          title: 'Kemarin',
          s: [
            ['I visited my grandmother yesterday.', 'Saya mengunjungi nenek saya kemarin.', ['Yesterday I visited my grandmother']],
            ['We watched a movie last night.', 'Kami menonton film tadi malam.', ['Last night we watched a movie']],
            ['She studied until midnight.', 'Dia belajar sampai tengah malam.'],
            ['The lecture started late.', 'Kuliahnya dimulai terlambat.'],
            ['They cleaned the lab after class.', 'Mereka membersihkan lab setelah kelas.', ['After class they cleaned the lab']],
          ],
          v: [['yesterday', 'kemarin'], ['last night', 'tadi malam'], ['midnight', 'tengah malam'], ['grandmother', 'nenek'], ['after', 'setelah']],
          f: [
            ['I ___ my homework last night.', ['finished', 'finish', 'finishes'], 0, "'Last night' = masa lalu → simple past (finished)."],
            ['She ___ in Jakarta in 2020.', ['lived', 'lives', 'living'], 0, "'In 2020' sudah lewat → lived."],
          ],
        },
        {
          title: 'Kata kerja tak beraturan',
          s: [
            ['I went to the beach last weekend.', 'Saya pergi ke pantai akhir pekan lalu.', ['Last weekend I went to the beach']],
            ['He bought a new laptop.', 'Dia membeli laptop baru.'],
            ['We ate fried rice for dinner.', 'Kami makan nasi goreng untuk makan malam.'],
            ['She took many photos.', 'Dia mengambil banyak foto.'],
            ['I saw your brother at the market.', 'Saya melihat saudara laki-lakimu di pasar.'],
          ],
          v: [['went', 'pergi (lampau)'], ['bought', 'membeli (lampau)'], ['ate', 'makan (lampau)'], ['saw', 'melihat (lampau)'], ['beach', 'pantai']],
          f: [
            ['Yesterday we ___ to the museum.', ['went', 'go', 'goed'], 0, "'Go' tidak beraturan: go → went. Tidak ada 'goed'."],
            ['Last week he ___ a letter to his mother.', ['wrote', 'writed', 'writes'], 0, 'write → wrote (tidak beraturan).'],
          ],
        },
        {
          title: 'Tanya & sangkal',
          s: [
            ['Did you finish the report?', 'Apakah kamu sudah menyelesaikan laporannya?'],
            ['I did not sleep well.', 'Saya tidak tidur nyenyak.'],
            ['Where did you go last holiday?', 'Ke mana kamu pergi liburan lalu?'],
            ['She did not bring her laptop.', 'Dia tidak membawa laptopnya.'],
            ['What did he say?', 'Apa yang dia katakan?'],
          ],
          v: [['report', 'laporan'], ['holiday', 'liburan'], ['bring', 'membawa'], ['say', 'berkata'], ['sleep', 'tidur']],
          f: [
            ['Did you ___ the email?', ['send', 'sent', 'sending'], 0, "Setelah 'did', kata kerja kembali ke bentuk dasar: send, bukan sent."],
            ["I didn't ___ him at the party.", ['see', 'saw', 'seen'], 0, "Setelah didn't → bentuk dasar: see."],
          ],
        },
      ],
    },
    {
      title: 'Rencana & masa depan',
      note: '<b>Be going to</b> untuk rencana yang sudah diputuskan atau prediksi dari bukti yang terlihat: <i>I am going to study abroad. Look at the clouds, it is going to rain.</i> <b>Will</b> untuk keputusan spontan, janji, dan perkiraan: <i>I will help you.</i> First conditional: <b>if + simple present, will + kata kerja dasar</b>.',
      lessons: [
        {
          title: 'Rencana',
          s: [
            ['I am going to apply for a scholarship.', 'Saya akan mendaftar beasiswa.'],
            ['We are going to visit Bali next month.', 'Kami akan mengunjungi Bali bulan depan.', ['Next month we are going to visit Bali']],
            ['Are you going to join the seminar?', 'Apakah kamu akan ikut seminar?'],
            ['She is going to buy a new phone.', 'Dia akan membeli ponsel baru.'],
            ['They are not going to come tonight.', 'Mereka tidak akan datang malam ini.'],
          ],
          v: [['scholarship', 'beasiswa'], ['next month', 'bulan depan'], ['join', 'ikut'], ['tonight', 'malam ini'], ['apply', 'mendaftar']],
          f: [
            ['Look at those dark clouds! It ___ rain.', ['is going to', 'will to', 'going'], 0, 'Ada bukti yang terlihat sekarang (awan gelap) → be going to.'],
            ['We ___ going to travel next year.', ['are', 'is', 'will'], 0, "'We' + are + going to."],
          ],
        },
        {
          title: 'Janji & keputusan',
          s: [
            ['I will call you later.', 'Saya akan meneleponmu nanti.'],
            ["Don't worry, I will help you.", 'Jangan khawatir, saya akan membantumu.'],
            ['It will be hot tomorrow.', 'Besok akan panas.', ['Tomorrow it will be hot']],
            ['Will you be at home tonight?', 'Apakah kamu akan di rumah malam ini?'],
            ['I think she will pass the test.', 'Saya rasa dia akan lulus tes.'],
          ],
          v: [['later', 'nanti'], ['worry', 'khawatir'], ['tomorrow', 'besok'], ['pass', 'lulus'], ['help', 'membantu']],
          f: [
            ['The phone is ringing. — OK, I ___ answer it!', ['will', 'am going to', 'going'], 0, 'Keputusan spontan saat itu juga → will.'],
            ['I promise I ___ be late again.', ["won't", "don't", 'am not'], 0, "Janji → will / won't (will not)."],
          ],
        },
        {
          title: 'Kalau...',
          s: [
            ['If it rains, we will stay at home.', 'Kalau hujan, kami akan tinggal di rumah.', ['We will stay at home if it rains']],
            ['If you study hard, you will pass.', 'Kalau kamu belajar giat, kamu akan lulus.', ['You will pass if you study hard']],
            ['I will text you when I arrive.', 'Saya akan mengirim pesan saat saya tiba.', ['When I arrive I will text you']],
            ['If I have time, I will cook dinner.', 'Kalau saya punya waktu, saya akan memasak makan malam.', ['I will cook dinner if I have time']],
            ['She will be happy if you come.', 'Dia akan senang kalau kamu datang.', ['If you come she will be happy']],
          ],
          v: [['if', 'kalau'], ['arrive', 'tiba'], ['time', 'waktu'], ['happy', 'senang'], ['stay', 'tinggal / tetap di']],
          f: [
            ['If it ___ tomorrow, we will cancel the trip.', ['rains', 'will rain', 'rained'], 0, "First conditional: if + simple present. Jangan pakai 'will' di bagian 'if'."],
            ['If you leave now, you ___ the bus.', ['will catch', 'caught', 'catching'], 0, 'Bagian hasil memakai will + kata kerja dasar.'],
          ],
        },
      ],
    },
    {
      title: 'Lebih lancar',
      note: 'Present perfect (<b>have/has + V3</b>) untuk pengalaman atau hal yang baru selesai: <i>I have been to Bali. She has finished.</i> <b>since</b> + titik waktu, <b>for</b> + durasi. Perbandingan: kata pendek + <b>-er</b> (taller), kata panjang pakai <b>more</b> (more expensive). Setelah modal (can, should, must) kata kerja selalu bentuk dasar.',
      lessons: [
        {
          title: 'Pengalaman',
          s: [
            ['I have never been to Japan.', 'Saya belum pernah ke Jepang.'],
            ['Have you ever eaten durian?', 'Apakah kamu pernah makan durian?'],
            ['She has finished her thesis.', 'Dia sudah menyelesaikan skripsinya.'],
            ['We have lived here for three years.', 'Kami sudah tinggal di sini selama tiga tahun.'],
            ['They have just arrived.', 'Mereka baru saja tiba.'],
          ],
          v: [['ever', 'pernah'], ['just', 'baru saja'], ['thesis', 'skripsi'], ['already', 'sudah'], ['since', 'sejak']],
          f: [
            ['I ___ this movie three times.', ['have seen', 'have saw', 'seen'], 0, 'Present perfect = have/has + V3 (seen).'],
            ['She has worked here ___ 2021.', ['since', 'for', 'from'], 0, "'Since' + titik waktu (2021); 'for' + durasi (three years)."],
          ],
        },
        {
          title: 'Membandingkan',
          s: [
            ['My room is bigger than yours.', 'Kamarku lebih besar daripada kamarmu.'],
            ['This book is more interesting than that one.', 'Buku ini lebih menarik daripada yang itu.'],
            ['Jakarta is the biggest city in Indonesia.', 'Jakarta adalah kota terbesar di Indonesia.'],
            ['English is easier than I thought.', 'Bahasa Inggris lebih mudah dari yang saya kira.'],
            ['She is as tall as her mother.', 'Dia setinggi ibunya.'],
          ],
          v: [['bigger', 'lebih besar'], ['easier', 'lebih mudah'], ['the best', 'terbaik'], ['as tall as', 'setinggi'], ['than', 'daripada']],
          f: [
            ['This exam is ___ than the last one.', ['more difficult', 'difficulter', 'most difficult'], 0, "Kata sifat panjang (difficult) pakai 'more', bukan -er."],
            ['Mount Everest is the ___ mountain in the world.', ['highest', 'higher', 'most high'], 0, "Superlatif kata pendek: the + -est (the highest)."],
          ],
        },
        {
          title: 'Bisa, harus, boleh',
          s: [
            ['You should drink more water.', 'Kamu sebaiknya minum lebih banyak air.'],
            ['Can I borrow your pen?', 'Boleh saya pinjam pulpenmu?'],
            ['We must submit the assignment by Friday.', 'Kami harus mengumpulkan tugas paling lambat hari Jumat.'],
            ['She can speak three languages.', 'Dia bisa berbicara tiga bahasa.'],
            ["You don't have to pay for the seminar.", 'Kamu tidak perlu membayar untuk seminar itu.'],
          ],
          v: [['should', 'sebaiknya'], ['must', 'harus'], ['borrow', 'meminjam'], ['submit', 'mengumpulkan'], ['language', 'bahasa']],
          f: [
            ['She can ___ the guitar very well.', ['play', 'plays', 'playing'], 0, 'Setelah modal (can, should, must), kata kerja selalu bentuk dasar.'],
            ["It's a free event. You ___ pay.", ["don't have to", "mustn't", 'have to'], 0, "'Don't have to' = tidak perlu. 'Mustn't' = dilarang."],
          ],
        },
      ],
    },
    {
      title: 'Kosakata IELTS',
      note: 'Kata-kata ini sering muncul di Reading dan bagus dipakai di Writing. Hafalkan sekalian pasangan katanya (collocation): <i>have a significant impact on</i>, <i>play a crucial role in</i>, <i>lead to</i>, <i>a sharp rise in</i>.',
      lessons: [
        {
          title: 'Sebab & akibat',
          s: [
            ['Pollution has a significant impact on public health.', 'Polusi berdampak besar pada kesehatan masyarakat.'],
            ['Rising prices are a major concern for students.', 'Kenaikan harga menjadi kekhawatiran utama bagi mahasiswa.'],
            ['Lack of sleep can lead to poor concentration.', 'Kurang tidur dapat menyebabkan konsentrasi yang buruk.'],
            ['The government should address this issue.', 'Pemerintah sebaiknya menangani masalah ini.'],
            ['Technology plays a crucial role in modern education.', 'Teknologi memegang peran penting dalam pendidikan modern.'],
          ],
          v: [['impact', 'dampak'], ['concern', 'kekhawatiran'], ['lead to', 'menyebabkan'], ['address an issue', 'menangani masalah'], ['crucial', 'sangat penting']],
          f: [
            ['Social media can ___ to anxiety among teenagers.', ['lead', 'cause', 'result'], 0, "Collocation: 'lead to'. 'Cause' langsung diikuti kata benda (cause anxiety), 'result' butuh 'in'."],
            ['Exercise has a positive ___ on mental health.', ['impact', 'affect', 'effective'], 0, "'Impact' kata benda + on. 'Affect' kata kerja, 'effective' kata sifat."],
          ],
        },
        {
          title: 'Data & tren',
          s: [
            ['The number of online students increased sharply.', 'Jumlah mahasiswa daring meningkat tajam.'],
            ['Sales remained stable throughout the year.', 'Penjualan tetap stabil sepanjang tahun.'],
            ['There was a slight decrease in unemployment.', 'Ada sedikit penurunan angka pengangguran.'],
            ['The figure reached a peak in 2020.', 'Angkanya mencapai puncak pada tahun 2020.', ['In 2020 the figure reached a peak']],
            ['Approximately half of the participants agreed.', 'Kira-kira setengah dari peserta setuju.'],
          ],
          v: [['increase', 'kenaikan'], ['decrease', 'penurunan'], ['stable', 'stabil'], ['approximately', 'kira-kira'], ['peak', 'puncak']],
          f: [
            ['The price of rice rose ___ from 2019 to 2022.', ['steadily', 'steady', 'steadiness'], 0, "Yang diterangkan kata kerja 'rose' → pakai adverb (steadily)."],
            ['There was a sharp ___ in the number of tourists.', ['rise', 'rose', 'risen'], 0, "Setelah 'a sharp' butuh kata benda: a rise. 'Rose' dan 'risen' itu kata kerja."],
          ],
        },
        {
          title: 'Berpendapat',
          s: [
            ['In my opinion, public transport should be cheaper.', 'Menurut saya, transportasi umum seharusnya lebih murah.'],
            ['On the other hand, it may increase taxes.', 'Di sisi lain, hal itu bisa menaikkan pajak.'],
            ['Furthermore, it would reduce traffic jams.', 'Selain itu, hal itu akan mengurangi kemacetan.'],
            ['There are both advantages and disadvantages.', 'Ada keuntungan dan kerugiannya.'],
            ['In conclusion, the benefits outweigh the drawbacks.', 'Kesimpulannya, manfaatnya lebih besar daripada kekurangannya.'],
          ],
          v: [['opinion', 'pendapat'], ['furthermore', 'selain itu'], ['advantage', 'keuntungan'], ['outweigh', 'lebih besar dari'], ['drawback', 'kekurangan']],
          f: [
            ['Cars are convenient. ___, they cause pollution.', ['However', 'Because', 'Although'], 0, "'However' menghubungkan dua kalimat yang bertentangan. 'Although' harus menyatu dalam satu kalimat."],
            ['___ conclusion, both views have some merit.', ['In', 'On', 'At'], 0, "Frasa tetap: 'In conclusion'."],
          ],
        },
      ],
    },
  ];

  const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'];

  // Soal IELTS: {q, o:[pilihan], a:indeks} untuk pilihan ganda, {q, a:['jawaban', 'variasi']} untuk isian.
  const IELTS = {
    listening: [
      {
        title: 'Pendaftaran gym (Part 1)',
        instr: 'Lengkapi formulir. Tulis SATU KATA dan/atau SATU ANGKA untuk tiap jawaban.',
        lines: [
          ['W', 'Good morning, Riverside Sports Centre. How can I help you?'],
          ['M', "Hi, I'd like to join the gym. Could you tell me about the membership options?"],
          ['W', 'Of course. We have a standard membership for forty-five dollars a month, or a student membership for thirty dollars a month.'],
          ['M', "I'm a student at the university, so the student one sounds good."],
          ['W', 'Great. Can I take your name, please?'],
          ['M', "Yes, it's Daniel Harper. That's H, A, R, P, E, R."],
          ['W', 'Thank you. When would you like to start?'],
          ['M', 'Next Monday, if possible.'],
          ['W', 'No problem. Are you interested in any of our classes? They are included in the price.'],
          ['M', "I'd like to try the yoga class. When is it?"],
          ['W', 'Yoga is on Wednesday evenings at seven.'],
          ['M', 'Perfect, thanks.'],
        ],
        qs: [
          { q: 'Surname: ______', a: ['harper'], why: 'Dia mengeja namanya: H-A-R-P-E-R.' },
          { q: 'Monthly fee (student): $______', a: ['30', 'thirty'], why: 'Standard $45, student $30. Daniel mahasiswa.' },
          { q: 'Start day: ______', a: ['monday', 'next monday'], why: "'Next Monday, if possible.'" },
          { q: 'Class chosen: ______', a: ['yoga'], why: "'I'd like to try the yoga class.'" },
          { q: 'Class time: Wednesday at ______ p.m.', a: ['7', 'seven', '7.00', '7:00'], why: "'Yoga is on Wednesday evenings at seven.'" },
        ],
      },
      {
        title: 'Tur perpustakaan kampus (Part 2)',
        instr: 'Pilih jawaban yang benar: A, B, atau C.',
        lines: [
          ['W', "Welcome to the university library. Let me tell you a few things before you start. The library is open from eight in the morning until ten at night on weekdays, but on weekends it closes at six in the evening. On the ground floor you'll find the help desk and the computer area. If you need a quiet place to study, go to the third floor, where talking is not allowed. Group study rooms are on the second floor, and you can book them online for up to two hours a day. You can borrow up to ten books at a time, and the loan period is three weeks. If you return a book late, you'll pay a fine of fifty cents per day. Finally, printing is available on every floor, but you need to add money to your student card first."],
        ],
        qs: [
          { q: 'On weekends, the library closes at', o: ['6 p.m.', '8 p.m.', '10 p.m.'], a: 0, why: "'On weekends it closes at six in the evening.' Jam 10 malam itu untuk hari kerja." },
          { q: 'The quiet study area is on the', o: ['ground floor', 'second floor', 'third floor'], a: 2, why: "'Go to the third floor, where talking is not allowed.'" },
          { q: 'Group study rooms can be booked for up to', o: ['one hour a day', 'two hours a day', 'three hours a day'], a: 1, why: "'Up to two hours a day.'" },
          { q: 'The loan period for books is', o: ['one week', 'two weeks', 'three weeks'], a: 2, why: "'The loan period is three weeks.' Angka 'ten' itu jumlah buku, bukan lama pinjam." },
          { q: 'Before printing, students must', o: ['ask the help desk', 'add money to their student card', 'book a computer online'], a: 1, why: "'You need to add money to your student card first.'" },
        ],
      },
      {
        title: 'Diskusi proyek (Part 3)',
        instr: 'Pilih jawaban yang benar: A, B, atau C.',
        lines: [
          ['M', 'So, Lisa, have you decided on a topic for our environmental science project?'],
          ['W', "I was thinking about plastic waste on beaches. There's a lot of data available."],
          ['M', "That's true, but lots of groups chose plastic last year. What about air quality in the city?"],
          ['W', 'Hmm, that could work. We could measure it ourselves with the sensors in the lab.'],
          ['M', 'Exactly. And the professor said original data gets higher marks.'],
          ['W', 'OK, air quality it is. How should we divide the work?'],
          ['M', "I'm better with numbers, so I'll analyse the data."],
          ['W', "Then I'll write the literature review. I've already read a few articles."],
          ['M', 'Great. When should we finish the first draft?'],
          ['W', "The deadline is the twentieth, so let's aim for the fifteenth to leave time for checking."],
        ],
        qs: [
          { q: 'Why does the man reject the topic of plastic waste?', o: ['There is not enough data.', 'Many groups chose it before.', 'It is too difficult to measure.'], a: 1, why: "'Lots of groups chose plastic last year.' Datanya justru banyak (jebakan A)." },
          { q: 'How will they collect data?', o: ['with sensors from the lab', 'from government reports', 'through online surveys'], a: 0, why: "'We could measure it ourselves with the sensors in the lab.'" },
          { q: 'According to the professor, higher marks are given for', o: ['longer reports', 'original data', 'group presentations'], a: 1, why: "'Original data gets higher marks.'" },
          { q: 'What will the woman be responsible for?', o: ['analysing the data', 'writing the literature review', 'contacting the professor'], a: 1, why: "Si pria analisis data; Lisa: 'I'll write the literature review.'" },
          { q: 'They plan to finish the first draft on the', o: ['15th', '20th', '25th'], a: 0, why: "Deadline tanggal 20, tapi mereka targetkan tanggal 15 ('aim for the fifteenth')." },
        ],
      },
    ],
    reading: [
      {
        title: 'The Birth of the Stethoscope',
        text: [
          "In 1816, the French doctor René Laennec was examining a young woman with heart problems. At the time, doctors usually listened to the chest by placing an ear directly against the patient's body, a method that was both uncomfortable and often ineffective. Laennec remembered that sound travels well through solid objects, so he rolled a sheet of paper into a tube and placed one end on the patient's chest. He was surprised to hear the heartbeat more clearly than ever before.",
          'Laennec soon replaced the paper with a wooden tube about 25 centimetres long, which he called the stethoscope, from the Greek words for "chest" and "to look at". He spent the next three years recording the sounds of different diseases and comparing them with what he found during autopsies. His book, published in 1819, helped turn listening to the body into a scientific skill.',
          'The modern stethoscope, with two earpieces and flexible tubes, appeared several decades later. Today, some stethoscopes can even record and amplify sounds digitally, but the basic idea remains the one Laennec discovered with a roll of paper.',
        ],
        qs: [
          { q: 'Before 1816, doctors commonly listened to the chest by putting an ear on the patient.', o: TFNG, a: 0, why: "Paragraf 1: 'doctors usually listened to the chest by placing an ear directly against the patient's body'." },
          { q: "Laennec's patient made a full recovery.", o: TFNG, a: 2, why: 'Teks tidak menyebut sama sekali apakah pasiennya sembuh.' },
          { q: 'The first wooden stethoscope was longer than 30 centimetres.', o: TFNG, a: 1, why: "Paragraf 2: 'about 25 centimetres long', jadi bukan lebih dari 30." },
          { q: 'Laennec compared the sounds he recorded with findings from autopsies.', o: TFNG, a: 0, why: "Paragraf 2: 'comparing them with what he found during autopsies'." },
          { q: 'Laennec designed the stethoscope with two earpieces.', o: TFNG, a: 1, why: "Paragraf 3: versi dua earpiece 'appeared several decades later', bukan buatan Laennec." },
          { q: 'Why did Laennec use a rolled sheet of paper?', o: ['He knew sound travels well through solid objects.', 'The patient refused to be examined.', 'Wooden tubes were too expensive.', 'Another doctor suggested it.'], a: 0, why: "Paragraf 1: 'Laennec remembered that sound travels well through solid objects'." },
          { q: 'The word "stethoscope" comes from Greek words meaning "chest" and "to ______ at". (ONE WORD)', a: ['look'], why: "Paragraf 2: 'from the Greek words for \"chest\" and \"to look at\"'." },
          { q: "Laennec's book was published in ______. (NUMBER)", a: ['1819'], why: "Paragraf 2: 'His book, published in 1819'." },
        ],
      },
      {
        title: 'Forests Between Land and Sea',
        text: [
          'Mangrove forests grow along tropical coastlines where land meets the sea. Their tangled roots, which rise above the mud, allow the trees to breathe in soil that is often low in oxygen. These roots also slow down moving water, so sediment settles around them instead of being washed away. As a result, mangroves help protect coastal villages from erosion and storm waves.',
          'Mangroves are also nurseries for marine life. Young fish and shrimp hide among the roots, where larger predators cannot easily reach them. Many of these species later move to coral reefs or the open sea, which means that the health of mangroves affects fisheries far from the shore.',
          'Despite these benefits, large areas of mangroves have been cleared for shrimp farms and coastal development. Some communities in Indonesia are now replanting mangroves, but restoration is slow: a seedling may take several years to develop roots strong enough to hold the soil.',
        ],
        qs: [
          { q: 'Mangrove roots help the trees breathe in soil with little oxygen.', o: TFNG, a: 0, why: "Paragraf 1: roots 'allow the trees to breathe in soil that is often low in oxygen'." },
          { q: 'Mangroves grow mainly in cold coastal regions.', o: TFNG, a: 1, why: "Paragraf 1: 'along tropical coastlines', bukan daerah dingin." },
          { q: 'Shrimp farming has caused the loss of some mangrove forests.', o: TFNG, a: 0, why: "Paragraf 3: 'cleared for shrimp farms'." },
          { q: 'The Indonesian government pays communities to replant mangroves.', o: TFNG, a: 2, why: 'Teks cuma bilang komunitas menanam ulang; soal pemerintah membayar tidak disebut.' },
          { q: 'A mangrove seedling can hold the soil firmly within a few weeks.', o: TFNG, a: 1, why: "Paragraf 3: butuh 'several years', bukan beberapa minggu." },
          { q: 'Why do young fish hide among mangrove roots?', o: ['to find warmer water', 'to avoid larger predators', 'to lay their eggs', 'to escape fishing boats'], a: 1, why: "Paragraf 2: 'where larger predators cannot easily reach them'." },
          { q: 'Mangrove roots slow down moving water, so ______ settles around them. (ONE WORD)', a: ['sediment'], why: "Paragraf 1: 'so sediment settles around them'." },
          { q: 'Mangroves act as ______ for marine life. (ONE WORD)', a: ['nurseries', 'nursery'], why: "Paragraf 2: 'Mangroves are also nurseries for marine life'." },
        ],
      },
      {
        title: 'Sleep and Memory',
        text: [
          'Many students stay up late before an exam, believing that extra hours of study will improve their results. However, research suggests that sleep plays an active role in learning. During deep sleep, the brain replays information gathered during the day, strengthening the connections between nerve cells that store new memories.',
          'In one type of experiment, participants learn a list of words or a simple skill and are tested later. Those who sleep between learning and testing usually remember more than those who stay awake for the same amount of time. Sleep seems especially helpful for linking new facts to knowledge a person already has.',
          'This does not mean that studying is unnecessary. Rather, it suggests that the most effective plan combines regular study with enough sleep. Cutting sleep to gain more study time may actually reduce how much a student remembers on the day of the exam.',
        ],
        qs: [
          { q: 'Research suggests that sleep plays an active role in learning.', o: TFNG, a: 0, why: "Paragraf 1: 'research suggests that sleep plays an active role in learning'." },
          { q: 'During deep sleep, the brain stops processing information.', o: TFNG, a: 1, why: "Paragraf 1: otak justru 'replays information gathered during the day'." },
          { q: 'The experiments described were carried out only on university students.', o: TFNG, a: 2, why: "Teks cuma bilang 'participants', tanpa menyebut siapa mereka." },
          { q: 'Sleep seems particularly useful for connecting new facts to existing knowledge.', o: TFNG, a: 0, why: "Paragraf 2: 'especially helpful for linking new facts to knowledge a person already has'." },
          { q: 'The author believes studying is unnecessary if you sleep enough.', o: TFNG, a: 1, why: "Paragraf 3: 'This does not mean that studying is unnecessary.'" },
          { q: 'What does the author recommend?', o: ['studying through the night before an exam', 'combining regular study with enough sleep', 'sleeping instead of studying', 'testing yourself immediately after learning'], a: 1, why: "Paragraf 3: 'the most effective plan combines regular study with enough sleep'." },
          { q: 'During deep sleep, the brain ______ information gathered during the day. (ONE WORD)', a: ['replays'], why: "Paragraf 1: 'the brain replays information'." },
          { q: 'Cutting sleep may reduce how much a student ______ on exam day. (ONE WORD)', a: ['remembers'], why: "Paragraf 3: 'reduce how much a student remembers'." },
        ],
      },
    ],
    writing: [
      'Some people believe that university education should be free for everyone. Others think students should pay for their own studies. Discuss both views and give your own opinion.',
      'In many countries, people are spending more and more time on social media. Do the advantages of this outweigh the disadvantages?',
      'Some people think that the best way to reduce traffic in cities is to make public transport free. To what extent do you agree or disagree?',
      'Many young people today prefer to work for themselves rather than for a company. Why is this happening? Is this a positive or negative development?',
      'Some people say that technology has made our lives more complicated. To what extent do you agree or disagree?',
      'Governments should spend more money on healthcare than on sports facilities. To what extent do you agree or disagree?',
      'In some countries, more and more people are choosing to live alone. What are the causes of this trend? What problems can it cause?',
      'Some people think children should start learning a foreign language at primary school rather than secondary school. Do the advantages of this outweigh the disadvantages?',
    ],
    speaking: {
      p1: [
        { topic: 'Hometown', qs: ['Where is your hometown?', 'What do you like most about it?', 'Has it changed much in recent years?'] },
        { topic: 'Study', qs: ['Do you work or are you a student?', 'Why did you choose your major?', 'What is the most difficult part of your studies?'] },
        { topic: 'Free time', qs: ['What do you usually do in your free time?', 'Do you prefer spending free time alone or with friends?', 'Is there a new hobby you would like to try?'] },
        { topic: 'Food', qs: ['What kind of food do you like?', 'Do you often cook at home?', 'Is there any food you disliked as a child but enjoy now?'] },
      ],
      p2: [
        { card: 'Describe a skill you learned that you think is useful.', points: ['what the skill is', 'when and how you learned it', 'how often you use it', 'and explain why you think it is useful.'], p3: ['Why do some adults find it hard to learn new skills?', 'Should schools teach more practical skills? Why or why not?'] },
        { card: 'Describe a place you visited that you would like to visit again.', points: ['where it is', 'when you went there', 'what you did there', 'and explain why you would like to go back.'], p3: ['How has tourism changed in your country in recent years?', 'What are the disadvantages of tourism for local people?'] },
        { card: 'Describe a person who has influenced you.', points: ['who the person is', 'how you know them', 'what they did', 'and explain how they influenced you.'], p3: ['Who has more influence on young people today, parents or celebrities?', 'What qualities make a good role model?'] },
        { card: 'Describe a piece of technology you use every day.', points: ['what it is', 'when you started using it', 'what you use it for', 'and explain how your life would be different without it.'], p3: ['Do you think people depend too much on technology?', 'How might technology change education in the future?'] },
      ],
    },
  };

  return { UNITS, IELTS };
})();
if (typeof module !== 'undefined') module.exports = LANCAR_CONTENT;
