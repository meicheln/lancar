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
    // Unit 8 dst. ditambahkan di belakang supaya progres lama (disimpan per nomor unit) tetap cocok.
    {
      title: 'Jalan-jalan',
      note: 'Minta tolong dengan sopan: <b>Could you...?</b> / <b>Can I...?</b> / <b>I would like...</b>. Arah: <i>go straight, turn left/right, opposite, next to</i>. Harga: <b>How much is...?</b> Terlalu = <b>too</b> + kata sifat, cukup = kata sifat + <b>enough</b>.',
      lessons: [
        {
          title: 'Tanya arah',
          s: [
            ['Excuse me, where is the train station?', 'Permisi, di mana stasiun kereta?'],
            ['Go straight and turn left at the bank.', 'Jalan lurus lalu belok kiri di bank.'],
            ['The museum is opposite the park.', 'Museumnya ada di seberang taman.'],
            ['Is it far from here?', 'Apakah jauh dari sini?'],
            ['It takes about ten minutes on foot.', 'Sekitar sepuluh menit jalan kaki.'],
          ],
          v: [['straight', 'lurus'], ['turn left', 'belok kiri'], ['opposite', 'di seberang'], ['far', 'jauh'], ['on foot', 'jalan kaki']],
          f: [
            ['Could you tell me where the bus stop ___?', ['is', 'are', 'be'], 0, "Pertanyaan tidak langsung: 'where the bus stop is', subjek dulu baru kata kerja. Subjeknya tunggal → is."],
            ['How ___ is the ticket? — Fifty thousand rupiah.', ['much', 'many', 'long'], 0, 'Menanyakan harga → How much.'],
          ],
        },
        {
          title: 'Bandara & hotel',
          s: [
            ['I would like to check in, please.', 'Saya mau check-in.'],
            ['Can I see your passport?', 'Boleh saya lihat paspor Anda?'],
            ['My flight leaves at six in the morning.', 'Pesawat saya berangkat jam enam pagi.'],
            ['Is breakfast included in the price?', 'Apakah sarapan sudah termasuk dalam harga?'],
            ['I booked a room for two nights.', 'Saya memesan kamar untuk dua malam.'],
          ],
          v: [['passport', 'paspor'], ['flight', 'penerbangan'], ['included', 'termasuk'], ['book a room', 'memesan kamar'], ['luggage', 'bagasi']],
          f: [
            ['I ___ like a window seat, please.', ['would', 'will', 'am'], 0, "'I would like' = permintaan sopan (saya ingin...)."],
            ['Our flight was delayed ___ two hours.', ['by', 'since', 'at'], 0, "'Delayed by two hours' = terlambat dua jam. 'Since' butuh titik waktu."],
          ],
        },
        {
          title: 'Belanja',
          s: [
            ['How much is this shirt?', 'Berapa harga kemeja ini?'],
            ['Do you have it in a smaller size?', 'Apakah ada ukuran yang lebih kecil?'],
            ['Can I pay by card?', 'Bisa bayar pakai kartu?'],
            ['That is too expensive for me.', 'Itu terlalu mahal buat saya.'],
            ['I will take the blue one.', 'Saya ambil yang biru.'],
          ],
          v: [['shirt', 'kemeja'], ['size', 'ukuran'], ['expensive', 'mahal'], ['cheap', 'murah'], ['pay', 'membayar']],
          f: [
            ["These shoes are ___ expensive. I can't buy them.", ['too', 'enough', 'very much'], 0, "'Too' + kata sifat = terlalu (sampai jadi masalah)."],
            ['Is this jacket big ___ for you?', ['enough', 'too', 'very'], 0, "'Enough' ditaruh SETELAH kata sifat: big enough."],
          ],
        },
      ],
    },
    {
      title: 'Kesehatan & tubuh',
      note: 'Keluhan: <b>I have a headache / a fever / a sore throat</b>. Sudah berapa lama: <b>for</b> + durasi, <b>since</b> + titik waktu. Saran pakai <b>should</b>: <i>You should rest.</i> Kalimat pasif sering muncul di teks medis: <i>Blood is pumped by the heart.</i>',
      lessons: [
        {
          title: 'Ke dokter',
          s: [
            ['I have a headache and a fever.', 'Saya sakit kepala dan demam.'],
            ['How long have you felt like this?', 'Sudah berapa lama kamu merasa begini?'],
            ['My throat hurts when I swallow.', 'Tenggorokan saya sakit saat menelan.'],
            ['You should take this medicine twice a day.', 'Kamu sebaiknya minum obat ini dua kali sehari.'],
            ['Please get some rest and drink water.', 'Tolong istirahat dan minum air.'],
          ],
          v: [['headache', 'sakit kepala'], ['fever', 'demam'], ['throat', 'tenggorokan'], ['medicine', 'obat'], ['swallow', 'menelan']],
          f: [
            ['I have had this cough ___ three days.', ['for', 'since', 'from'], 0, 'Durasi (three days) → for.'],
            ['You ___ see a doctor if the pain gets worse.', ['should', "shouldn't", 'must not'], 0, 'Memberi saran → should.'],
          ],
        },
        {
          title: 'Tubuh & alat medis',
          s: [
            ['The heart pumps blood through the body.', 'Jantung memompa darah ke seluruh tubuh.'],
            ['The nurse measured my blood pressure.', 'Perawat mengukur tekanan darah saya.'],
            ['An X-ray shows the bones inside the body.', 'Rontgen memperlihatkan tulang di dalam tubuh.'],
            ['This sensor records the heart rate.', 'Sensor ini merekam detak jantung.'],
            ['The patient needs a blood test.', 'Pasien itu perlu tes darah.'],
          ],
          v: [['heart', 'jantung'], ['blood pressure', 'tekanan darah'], ['bone', 'tulang'], ['nurse', 'perawat'], ['heart rate', 'detak jantung']],
          f: [
            ['The doctor listened to my heart ___ a stethoscope.', ['with', 'by', 'from'], 0, 'Alat yang dipakai → with.'],
            ['Blood ___ through the body by the heart.', ['is pumped', 'pumps', 'pumping'], 0, 'Darahnya dipompa (pasif): is + V3 (pumped).'],
          ],
        },
        {
          title: 'Hidup sehat',
          s: [
            ['Regular exercise keeps your heart healthy.', 'Olahraga teratur menjaga jantungmu tetap sehat.'],
            ['I am trying to eat less sugar.', 'Saya sedang berusaha makan lebih sedikit gula.'],
            ['Adults need seven to nine hours of sleep.', 'Orang dewasa butuh tujuh sampai sembilan jam tidur.'],
            ['Smoking is bad for your lungs.', 'Merokok buruk untuk paru-parumu.'],
            ['She walks ten thousand steps every day.', 'Dia berjalan sepuluh ribu langkah setiap hari.', ['Every day she walks ten thousand steps']],
          ],
          v: [['healthy', 'sehat'], ['sugar', 'gula'], ['lungs', 'paru-paru'], ['adult', 'orang dewasa'], ['step', 'langkah']],
          f: [
            ['You should eat ___ fast food.', ['less', 'fewer', 'many'], 0, "'Fast food' tidak bisa dihitung → less. 'Fewer' untuk benda yang bisa dihitung."],
            ['There are ___ calories in water.', ['no', 'any', 'none'], 0, "'There are no...' = tidak ada. 'Any' butuh kalimat negatif, 'none' tidak diikuti kata benda."],
          ],
        },
      ],
    },
    {
      title: 'Kerja & wawancara',
      note: 'Pengalaman tanpa waktu spesifik pakai <b>present perfect</b> (<i>I have worked on a sensor project</i>). Kejadian dengan waktu jelas pakai <b>past simple</b> (<i>Last year I led a team</i>). Frasa tetap: <b>interested in</b>, <b>responsible for</b>, <b>look forward to + V-ing</b>.',
      lessons: [
        {
          title: 'Perkenalan diri',
          s: [
            ['I am a biomedical engineering student.', 'Saya mahasiswa teknik biomedis.'],
            ['I am interested in medical devices.', 'Saya tertarik pada alat kesehatan.'],
            ['I have worked on a sensor project.', 'Saya pernah mengerjakan proyek sensor.'],
            ['My strength is solving problems.', 'Kelebihan saya adalah memecahkan masalah.'],
            ['I would like to learn from your team.', 'Saya ingin belajar dari tim Anda.'],
          ],
          v: [['interested in', 'tertarik pada'], ['device', 'alat'], ['strength', 'kelebihan'], ['weakness', 'kekurangan'], ['team', 'tim']],
          f: [
            ['I am interested ___ biomedical research.', ['in', 'on', 'at'], 0, 'Frasa tetap: interested in.'],
            ['I ___ three projects since 2024.', ['have completed', 'completed', 'complete'], 0, "'Since 2024' sampai sekarang → present perfect."],
          ],
        },
        {
          title: 'Cerita pengalaman',
          s: [
            ['Last year I led a team of five students.', 'Tahun lalu saya memimpin tim berisi lima mahasiswa.', ['I led a team of five students last year']],
            ['We designed a low-cost heart rate monitor.', 'Kami merancang monitor detak jantung berbiaya rendah.'],
            ['I learned how to work under pressure.', 'Saya belajar cara bekerja di bawah tekanan.'],
            ['The project won second place.', 'Proyek itu meraih juara kedua.'],
            ['I am responsible for testing the prototype.', 'Saya bertanggung jawab untuk menguji prototipe.'],
          ],
          v: [['led', 'memimpin (lampau)'], ['designed', 'merancang (lampau)'], ['pressure', 'tekanan'], ['responsible for', 'bertanggung jawab atas'], ['prototype', 'prototipe']],
          f: [
            ['I am responsible ___ managing the budget.', ['for', 'of', 'to'], 0, 'Frasa tetap: responsible for + V-ing.'],
            ['In 2025, our team ___ a national competition.', ['won', 'has won', 'wins'], 0, "Waktu spesifik di masa lalu (in 2025) → past simple, bukan present perfect."],
          ],
        },
        {
          title: 'Email & rapat',
          s: [
            ['Thank you for your quick reply.', 'Terima kasih atas balasan cepat Anda.'],
            ['I am writing to ask about the internship.', 'Saya menulis untuk menanyakan tentang magang.'],
            ['Could we schedule a meeting next week?', 'Bisakah kita menjadwalkan rapat minggu depan?'],
            ['Please find the attached file.', 'Silakan lihat file terlampir.'],
            ['I look forward to hearing from you.', 'Saya menantikan kabar dari Anda.'],
          ],
          v: [['reply', 'balasan'], ['internship', 'magang'], ['schedule', 'menjadwalkan'], ['attached', 'terlampir'], ['deadline', 'tenggat']],
          f: [
            ['I look forward to ___ from you.', ['hearing', 'hear', 'heard'], 0, "'Look forward to' diikuti V-ing: hearing."],
            ['Could you send me the report ___ Friday?', ['by', 'until', 'since'], 0, "'By Friday' = paling lambat hari Jumat."],
          ],
        },
      ],
    },
    {
      title: 'Pasif & kata orang',
      note: 'Kalimat pasif = <b>be + V3</b>, dipakai saat pelakunya tidak penting: <i>The lab is cleaned every day. The bridge was built in 1990.</i> Reported speech: ucapan orang mundur satu tense: <i>"I am tired" → She said she was tired.</i> <b>Tell</b> diikuti orang (told me), <b>say</b> tidak (said that).',
      lessons: [
        {
          title: 'Pasif sekarang',
          s: [
            ['English is spoken in many countries.', 'Bahasa Inggris digunakan di banyak negara.'],
            ['The lab is cleaned every morning.', 'Lab dibersihkan setiap pagi.'],
            ['These samples are stored in a freezer.', 'Sampel-sampel ini disimpan di dalam freezer.'],
            ['Coffee is grown in Lampung.', 'Kopi ditanam di Lampung.'],
            ['The results are checked by two researchers.', 'Hasilnya diperiksa oleh dua peneliti.'],
          ],
          v: [['spoken', 'diucapkan'], ['stored', 'disimpan'], ['grown', 'ditanam'], ['sample', 'sampel'], ['researcher', 'peneliti']],
          f: [
            ['Rice ___ in many parts of Asia.', ['is grown', 'is grow', 'grows by'], 0, 'Pasif simple present: is/are + V3 (grown).'],
            ['The machines ___ every week.', ['are checked', 'check', 'are check'], 0, 'Mesinnya dicek (pasif), subjek jamak → are + V3.'],
          ],
        },
        {
          title: 'Pasif lampau',
          s: [
            ['The bridge was built in 1990.', 'Jembatan itu dibangun pada tahun 1990.'],
            ['The telephone was invented in the nineteenth century.', 'Telepon ditemukan pada abad kesembilan belas.'],
            ['Our flight was cancelled because of the storm.', 'Penerbangan kami dibatalkan karena badai.'],
            ['The patients were treated in the new hospital.', 'Para pasien dirawat di rumah sakit baru.'],
            ['My phone was stolen yesterday.', 'Ponsel saya dicuri kemarin.', ['Yesterday my phone was stolen']],
          ],
          v: [['built', 'dibangun'], ['invented', 'ditemukan'], ['cancelled', 'dibatalkan'], ['treated', 'dirawat'], ['stolen', 'dicuri']],
          f: [
            ['Penicillin ___ by Alexander Fleming in 1928.', ['was discovered', 'discovered', 'is discovered'], 0, 'Kejadian lampau + pasif → was + V3.'],
            ['The letters ___ yesterday.', ['were sent', 'was sent', 'sent'], 0, 'Subjek jamak (the letters) → were + V3.'],
          ],
        },
        {
          title: 'Kata orang',
          s: [
            ['She said that she was tired.', 'Dia bilang dia lelah.'],
            ['He told me that the exam was difficult.', 'Dia bilang ke saya bahwa ujiannya sulit.'],
            ['The lecturer asked us to submit the report.', 'Dosen meminta kami mengumpulkan laporan.'],
            ['They said they would come later.', 'Mereka bilang mereka akan datang nanti.'],
            ['My friend asked me where I lived.', 'Teman saya bertanya di mana saya tinggal.'],
          ],
          v: [['said', 'berkata (lampau)'], ['told', 'memberi tahu (lampau)'], ['asked', 'bertanya'], ['later', 'nanti'], ['that', 'bahwa']],
          f: [
            ["'I am busy.' → He said he ___ busy.", ['was', 'is', 'be'], 0, 'Reported speech mundur satu tense: am → was.'],
            ['She ___ me that she liked the movie.', ['told', 'said', 'spoke'], 0, "'Tell' langsung diikuti orangnya (told me). 'Said' tidak diikuti orang langsung."],
          ],
        },
      ],
    },
    {
      title: 'Kalimat kompleks',
      note: '<b>Relative clause</b>: who (orang), which (benda), where (tempat): <i>The woman who lives next door is a nurse.</i> Second conditional untuk andai-andai: <b>if + past simple, would + kata kerja dasar</b>: <i>If I had more time, I would learn Japanese.</i> Penghubung: <b>although</b> (meskipun), <b>unless</b> (kecuali kalau), <b>while</b> (saat).',
      lessons: [
        {
          title: 'Who, which, where',
          s: [
            ['The woman who lives next door is a nurse.', 'Wanita yang tinggal di sebelah adalah perawat.'],
            ['This is the book which changed my life.', 'Ini buku yang mengubah hidup saya.'],
            ['That is the cafe where we first met.', 'Itu kafe tempat kita pertama bertemu.'],
            ['I have a friend who speaks Korean.', 'Saya punya teman yang bisa berbahasa Korea.'],
            ['The laptop which I bought last week is broken.', 'Laptop yang saya beli minggu lalu rusak.'],
          ],
          v: [['who', 'yang (orang)'], ['which', 'yang (benda)'], ['where', 'tempat (di mana)'], ['next door', 'sebelah rumah'], ['broken', 'rusak']],
          f: [
            ['The man ___ fixed my car was very friendly.', ['who', 'which', 'where'], 0, 'Menerangkan orang → who.'],
            ['This is the hospital ___ I was born.', ['where', 'which', 'who'], 0, 'Menerangkan tempat → where.'],
          ],
        },
        {
          title: 'Andai saja',
          s: [
            ['If I had more time, I would learn Japanese.', 'Kalau saya punya lebih banyak waktu, saya akan belajar bahasa Jepang.', ['I would learn Japanese if I had more time']],
            ['If I were you, I would apply for that job.', 'Kalau saya jadi kamu, saya akan melamar pekerjaan itu.', ['I would apply for that job if I were you']],
            ['What would you do if you won the lottery?', 'Apa yang akan kamu lakukan kalau kamu menang lotre?'],
            ['If she lived closer, we would meet more often.', 'Kalau dia tinggal lebih dekat, kami akan lebih sering bertemu.', ['We would meet more often if she lived closer']],
            ['I would travel the world if I had money.', 'Saya akan keliling dunia kalau saya punya uang.', ['If I had money I would travel the world']],
          ],
          v: [['if I were you', 'kalau saya jadi kamu'], ['would', 'akan (andai)'], ['lottery', 'lotre'], ['closer', 'lebih dekat'], ['often', 'sering']],
          f: [
            ['If I ___ rich, I would buy a house for my parents.', ['were', 'am', 'will be'], 0, "Second conditional: if + past simple. Untuk 'to be' biasanya pakai 'were' untuk semua subjek."],
            ['If he studied harder, he ___ the exam.', ['would pass', 'will pass', 'passes'], 0, 'Bagian hasil second conditional: would + kata kerja dasar.'],
          ],
        },
        {
          title: 'Menyambung ide',
          s: [
            ['Although it was raining, we went to the beach.', 'Meskipun hujan, kami pergi ke pantai.', ['We went to the beach although it was raining']],
            ['I stayed at home because I was sick.', 'Saya di rumah karena saya sakit.', ['Because I was sick I stayed at home']],
            ['She studied hard, so she passed the exam.', 'Dia belajar keras, jadi dia lulus ujian.'],
            ['Unless you hurry, you will miss the bus.', 'Kalau kamu tidak buru-buru, kamu akan ketinggalan bus.', ['You will miss the bus unless you hurry']],
            ['While I was cooking, the power went out.', 'Saat saya sedang memasak, listriknya padam.', ['The power went out while I was cooking']],
          ],
          v: [['although', 'meskipun'], ['unless', 'kecuali kalau'], ['while', 'saat'], ['so', 'jadi'], ['power cut', 'listrik padam']],
          f: [
            ['___ he is rich, he lives in a small house.', ['Although', 'Because', 'So'], 0, 'Dua hal bertentangan (kaya tapi rumahnya kecil) → although.'],
            ["You can't enter ___ you have a ticket.", ['unless', 'if', 'because'], 0, "'Unless' = kecuali kalau. Nggak punya tiket → nggak bisa masuk."],
          ],
        },
      ],
    },
    {
      title: 'Makanan & jumlah',
      note: 'Benda yang bisa dihitung (egg, apple) punya bentuk jamak; yang tidak bisa dihitung (water, rice, money) tidak. Pakai <b>many</b> untuk yang bisa dihitung dan <b>much</b> untuk yang tidak: <i>How many eggs? How much water?</i> <b>Some</b> untuk kalimat positif dan tawaran, <b>any</b> untuk kalimat tanya dan sangkal: <i>I have some rice. Do you have any milk?</i>',
      lessons: [
        {
          title: 'Di restoran',
          s: [
            ['Can I see the menu, please?', 'Boleh saya lihat menunya?'],
            ["I'd like a bowl of chicken soup.", 'Saya mau semangkuk sup ayam.'],
            ['Is this dish very spicy?', 'Apakah masakan ini sangat pedas?'],
            ['Could we have the bill, please?', 'Boleh minta tagihannya?'],
            ['The fried rice here is delicious.', 'Nasi goreng di sini enak sekali.'],
          ],
          v: [['menu', 'daftar menu'], ['spicy', 'pedas'], ['bill', 'tagihan'], ['delicious', 'enak'], ['bowl', 'mangkuk']],
          f: [
            ["I'd ___ a glass of iced tea, please.", ['like', 'liking', 'liked'], 0, "'I'd like...' itu cara sopan untuk memesan, artinya 'saya mau...'."],
            ['Could we have the ___, please? We want to pay.', ['bill', 'menu', 'table'], 0, "Mau bayar → minta 'the bill' (tagihan)."],
          ],
        },
        {
          title: 'Some & any',
          s: [
            ['There is some milk in the fridge.', 'Ada susu di kulkas.'],
            ["We don't have any eggs.", 'Kami tidak punya telur sama sekali.'],
            ['Do you have any questions?', 'Apakah kamu punya pertanyaan?'],
            ['I bought some bread for breakfast.', 'Saya membeli roti untuk sarapan.'],
            ['Would you like some coffee?', 'Kamu mau kopi?'],
          ],
          v: [['fridge', 'kulkas'], ['egg', 'telur'], ['bread', 'roti'], ['question', 'pertanyaan'], ['breakfast', 'sarapan']],
          f: [
            ['Is there ___ sugar in the kitchen?', ['any', 'some', 'many'], 0, 'Kalimat tanya biasa → any.'],
            ['I need ___ water. I am thirsty.', ['some', 'any', 'many'], 0, 'Kalimat positif → some. Water tidak bisa dihitung, jadi bukan many.'],
          ],
        },
        {
          title: 'Much & many',
          s: [
            ['How many students are in your class?', 'Ada berapa mahasiswa di kelasmu?'],
            ['How much money do you need?', 'Berapa banyak uang yang kamu butuhkan?'],
            ["I don't drink much coffee.", 'Saya tidak banyak minum kopi.'],
            ['There are a lot of people at the market.', 'Ada banyak orang di pasar.'],
            ['I have a few friends in Jakarta.', 'Saya punya beberapa teman di Jakarta.'],
          ],
          v: [['how many', 'berapa (bisa dihitung)'], ['how much', 'berapa (tidak bisa dihitung)'], ['a lot of', 'banyak'], ['a few', 'beberapa'], ['a little', 'sedikit']],
          f: [
            ['How ___ rice do you want?', ['much', 'many', 'few'], 0, 'Rice (nasi) tidak bisa dihitung → much.'],
            ['There are too ___ cars in the city.', ['many', 'much', 'little'], 0, 'Cars bisa dihitung (jamak) → many.'],
          ],
        },
      ],
    },
    {
      title: 'A, an, the & pola kata kerja',
      note: '<b>a</b> sebelum bunyi konsonan, <b>an</b> sebelum bunyi vokal: <i>a book, an apple, an hour</i>. <b>the</b> untuk benda yang sudah jelas atau sudah disebut. Sebagian kata kerja diikuti <b>-ing</b> (enjoy, finish, avoid, mind, keep): <i>I enjoy cooking.</i> Sebagian lagi diikuti <b>to</b> + kata kerja (want, decide, plan, hope): <i>I want to travel.</i>',
      lessons: [
        {
          title: 'A, an, the',
          s: [
            ['I eat an apple every morning.', 'Saya makan apel setiap pagi.', ['Every morning I eat an apple']],
            ['She is an engineer at a big company.', 'Dia seorang insinyur di perusahaan besar.'],
            ['Please close the door.', 'Tolong tutup pintunya.'],
            ['We waited for an hour.', 'Kami menunggu selama satu jam.'],
            ['The sun rises in the east.', 'Matahari terbit di timur.'],
          ],
          v: [['engineer', 'insinyur'], ['hour', 'jam (lamanya)'], ['east', 'timur'], ['door', 'pintu'], ['company', 'perusahaan']],
          f: [
            ['He is ___ honest man.', ['an', 'a', 'the'], 0, "Huruf h di 'honest' tidak dibaca, jadi bunyi awalnya vokal → an."],
            ['Can you turn off ___ light, please?', ['the', 'a', 'an'], 0, 'Lampu yang dimaksud sudah jelas (lampu di ruangan ini) → the.'],
          ],
        },
        {
          title: 'Enjoy + -ing',
          s: [
            ['I enjoy cooking for my family.', 'Saya suka memasak untuk keluarga saya.'],
            ['She finished writing her thesis.', 'Dia sudah selesai menulis skripsinya.'],
            ['Try to avoid eating late at night.', 'Usahakan hindari makan larut malam.'],
            ['Do you mind opening the window?', 'Apakah kamu keberatan membuka jendela?'],
            ['He keeps checking his phone.', 'Dia terus-terusan mengecek ponselnya.'],
          ],
          v: [['enjoy', 'menikmati'], ['finish', 'menyelesaikan'], ['avoid', 'menghindari'], ['mind', 'keberatan'], ['keep', 'terus (melakukan)']],
          f: [
            ['I enjoy ___ to music.', ['listening', 'to listen', 'listen'], 0, 'Setelah enjoy, kata kerjanya pakai -ing.'],
            ['Have you finished ___ your homework?', ['doing', 'to do', 'do'], 0, 'Setelah finish, kata kerjanya pakai -ing.'],
          ],
        },
        {
          title: 'Want + to',
          s: [
            ['I want to study abroad.', 'Saya ingin kuliah di luar negeri.'],
            ['We decided to take the train.', 'Kami memutuskan naik kereta.'],
            ['She is planning to open a cafe.', 'Dia berencana membuka kafe.'],
            ['Remember to lock the door.', 'Jangan lupa mengunci pintu.'],
            ['They hope to finish the project soon.', 'Mereka berharap bisa segera menyelesaikan proyeknya.'],
          ],
          v: [['abroad', 'luar negeri'], ['decide', 'memutuskan'], ['plan', 'berencana'], ['lock', 'mengunci'], ['hope', 'berharap']],
          f: [
            ['I decided ___ English every day.', ['to practise', 'practising', 'practise'], 0, 'Setelah decide, pakai to + kata kerja.'],
            ['He wants ___ a new laptop.', ['to buy', 'buying', 'buy'], 0, 'Setelah want, pakai to + kata kerja.'],
          ],
        },
      ],
    },
    {
      title: 'Perasaan & kebiasaan',
      note: 'Akhiran <b>-ed</b> untuk perasaan orang, <b>-ing</b> untuk hal yang menyebabkannya: <i>I am bored because the movie is boring.</i> <b>Used to</b> + kata kerja dasar untuk kebiasaan dulu yang sekarang sudah tidak: <i>I used to play football.</i> Di kalimat tanya dan sangkal (setelah did) jadi <b>use to</b>: <i>Did you use to live here?</i>',
      lessons: [
        {
          title: 'Bored atau boring?',
          s: [
            ['I am bored because the lecture is boring.', 'Saya bosan karena kuliahnya membosankan.'],
            ['She was surprised by the news.', 'Dia terkejut dengan berita itu.'],
            ['The results were very disappointing.', 'Hasilnya sangat mengecewakan.'],
            ['Are you interested in photography?', 'Apakah kamu tertarik dengan fotografi?'],
            ['I felt tired after the long trip.', 'Saya merasa lelah setelah perjalanan panjang.', ['After the long trip I felt tired']],
          ],
          v: [['bored', 'bosan'], ['boring', 'membosankan'], ['surprised', 'terkejut'], ['disappointing', 'mengecewakan'], ['interested', 'tertarik']],
          f: [
            ['The movie was so ___ that I fell asleep.', ['boring', 'bored', 'bore'], 0, 'Filmnya yang bikin bosan → -ing (boring).'],
            ['I am ___ in learning Japanese.', ['interested', 'interesting', 'interest'], 0, 'Perasaan orangnya (saya tertarik) → -ed (interested).'],
          ],
        },
        {
          title: 'Menggambarkan orang',
          s: [
            ['My sister is tall and has long hair.', 'Kakak perempuan saya tinggi dan berambut panjang.'],
            ['He is very friendly and easy to talk to.', 'Dia sangat ramah dan enak diajak ngobrol.'],
            ['Our teacher is strict but fair.', 'Guru kami tegas tapi adil.'],
            ['What does your best friend look like?', 'Sahabatmu penampilannya seperti apa?'],
            ['She is the most hardworking person I know.', 'Dia orang paling rajin yang saya kenal.'],
          ],
          v: [['friendly', 'ramah'], ['strict', 'tegas'], ['fair', 'adil'], ['hardworking', 'rajin'], ['look like', 'kelihatan seperti']],
          f: [
            ['What does he ___ like? — He is tall and thin.', ['look', 'looks', 'looking'], 0, "Tanya penampilan: 'What does he look like?'. Setelah does, kata kerjanya bentuk dasar."],
            ['She ___ long black hair.', ['has', 'have', 'is'], 0, 'Rambut itu dimiliki → has (subjeknya she, jadi bukan have).'],
          ],
        },
        {
          title: 'Dulu (used to)',
          s: [
            ['I used to live in Bandar Lampung.', 'Dulu saya tinggal di Bandar Lampung.'],
            ['He used to smoke, but he stopped last year.', 'Dulu dia merokok, tapi dia berhenti tahun lalu.'],
            ['Did you use to play games every day?', 'Dulu kamu main game setiap hari?'],
            ["We didn't use to have a car.", 'Dulu kami tidak punya mobil.'],
            ['There used to be a cinema here.', 'Dulu ada bioskop di sini.'],
          ],
          v: [['used to', 'dulu (kebiasaan)'], ['smoke', 'merokok'], ['stop', 'berhenti'], ['cinema', 'bioskop'], ['every day', 'setiap hari']],
          f: [
            ['I ___ play football when I was a child.', ['used to', 'use to', 'was used to'], 0, 'Kebiasaan masa lalu di kalimat positif → used to.'],
            ['Did you ___ live near the beach?', ['use to', 'used to', 'using to'], 0, 'Setelah did, pakai bentuk dasar: use to.'],
          ],
        },
      ],
    },
    {
      title: 'Ngobrol santai',
      note: '<b>Phrasal verb</b> = kata kerja + kata kecil, artinya bisa berubah total: <i>give up</i> (menyerah), <i>find out</i> (mencari tahu). <b>Question tag</b> dipakai seperti "kan?" untuk minta persetujuan. Kalimat positif → tag negatif, kalimat negatif → tag positif, pakai kata bantu yang sama: <i>It is hot, isn\'t it? You don\'t smoke, do you?</i>',
      lessons: [
        {
          title: 'Phrasal verb',
          s: [
            ["Don't give up, you can do it.", 'Jangan menyerah, kamu pasti bisa.'],
            ['I need to find out the exam schedule.', 'Saya perlu mencari tahu jadwal ujian.'],
            ['Please turn off your phone during the test.', 'Tolong matikan ponselmu selama tes.'],
            ['She looks after her little brother.', 'Dia menjaga adik laki-lakinya.'],
            ['We ran out of rice this morning.', 'Beras kami habis tadi pagi.', ['This morning we ran out of rice']],
          ],
          v: [['give up', 'menyerah'], ['find out', 'mencari tahu'], ['turn off', 'mematikan'], ['look after', 'menjaga'], ['run out of', 'kehabisan']],
          f: [
            ['Can you ___ the TV? I want to sleep.', ['turn off', 'turn on', 'turn up'], 0, 'Mau tidur → TV-nya dimatikan: turn off.'],
            ['My grandmother ___ my cat when I travel.', ['looks after', 'looks for', 'looks at'], 0, 'Look after = menjaga. Look for = mencari, look at = melihat.'],
          ],
        },
        {
          title: 'Basa-basi',
          s: [
            ['How was your weekend?', 'Akhir pekanmu gimana?'],
            ['Long time no see!', 'Lama nggak ketemu!'],
            ['What have you been up to lately?', 'Akhir-akhir ini kamu lagi sibuk apa?'],
            ['It was nice talking to you.', 'Senang ngobrol sama kamu.'],
            ['See you around, take care!', 'Sampai ketemu lagi, hati-hati ya!'],
          ],
          v: [['weekend', 'akhir pekan'], ['lately', 'akhir-akhir ini'], ['take care', 'hati-hati'], ['nice', 'menyenangkan'], ['see you', 'sampai jumpa']],
          f: [
            ['What have you been ___ to lately?', ['up', 'on', 'in'], 0, "'What have you been up to?' artinya 'lagi sibuk apa?'."],
            ['It was nice ___ to you. See you!', ['talking', 'talk', 'talked'], 0, "Pola tetap: 'It was nice talking to you.'"],
          ],
        },
        {
          title: 'Kan? (question tag)',
          s: [
            ["It's hot today, isn't it?", 'Hari ini panas, ya?'],
            ["You are a student, aren't you?", 'Kamu mahasiswa, kan?'],
            ["She doesn't eat meat, does she?", 'Dia nggak makan daging, kan?'],
            ["They went to Bali last year, didn't they?", 'Mereka ke Bali tahun lalu, kan?'],
            ["You can swim, can't you?", 'Kamu bisa berenang, kan?'],
          ],
          v: [['meat', 'daging'], ['swim', 'berenang'], ['hot', 'panas'], ['last year', 'tahun lalu'], ['agree', 'setuju']],
          f: [
            ['You like coffee, ___ you?', ["don't", 'do', "aren't"], 0, "Kalimat positif dengan kata kerja biasa (simple present) → tag negatif pakai don't: don't you?"],
            ["He isn't coming, ___ he?", ['is', "isn't", 'does'], 0, 'Kalimat negatif → tag positif dengan kata bantu yang sama (is): is he?'],
          ],
        },
      ],
    },
  ];

  const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'];
  const YNNG = ['YES', 'NO', 'NOT GIVEN'];

  // Soal IELTS: {q, o:[pilihan], a:indeks} untuk pilihan ganda, {q, a:['jawaban', 'variasi']} untuk isian.
  const IELTS = {
    listening: [
      {
        title: 'Pendaftaran gym (Part 1)', part: 1,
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
        title: 'Tur perpustakaan kampus (Part 2)', part: 2,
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
        title: 'Diskusi proyek (Part 3)', part: 3,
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
      {
        title: 'Pesan tur kota (Part 1)', part: 1,
        instr: 'Lengkapi formulir. Tulis SATU KATA dan/atau SATU ANGKA untuk tiap jawaban.',
        lines: [
          ['W', 'Good afternoon, City Explorer Tours. How can I help?'],
          ['M', "Hi, I'd like to book the river tour for this Saturday."],
          ['W', 'Certainly. How many people is that for?'],
          ['M', 'Three adults.'],
          ['W', "The river tour costs twenty-five dollars per person, so that's seventy-five dollars in total."],
          ['M', "That's fine. What time does it start?"],
          ['W', 'It leaves at half past nine from the main pier, next to the old lighthouse.'],
          ['M', 'Great. Do we need to bring anything?'],
          ['W', 'Just a hat and some water. Lunch is provided on the boat.'],
          ['M', "Perfect. My name is Kevin Lowe. That's L, O, W, E."],
        ],
        qs: [
          { q: 'Day of the tour: ______', a: ['saturday', 'this saturday'], why: "'The river tour for this Saturday.'" },
          { q: 'Number of people: ______', a: ['3', 'three'], why: "'Three adults.'" },
          { q: 'Total price: $______', a: ['75', 'seventy-five', 'seventy five'], why: '$25 per orang × 3 = $75 (disebut langsung: seventy-five dollars in total).' },
          { q: 'Meeting point: main pier, next to the old ______', a: ['lighthouse'], why: "'From the main pier, next to the old lighthouse.'" },
          { q: "Customer's surname: ______", a: ['lowe'], why: 'Dia mengeja: L-O-W-E.' },
        ],
      },
      {
        title: 'Pengumuman pameran kesehatan (Part 2)', part: 2,
        instr: 'Pilih jawaban yang benar: A, B, atau C.',
        lines: [
          ['W', 'Good morning, listeners. This Sunday, the city hospital is holding a free health fair in Central Park. The fair runs from nine in the morning until two in the afternoon. Nurses will check your blood pressure and blood sugar at no cost, and doctors will give short talks about healthy eating. Children can join a fun activity zone near the main entrance. Please note that parking at the park is very limited, so visitors are advised to take the bus. Anyone who wants a free eye test should register online before Friday, because places are limited to one hundred people.'],
        ],
        qs: [
          { q: 'Where is the health fair?', o: ['at the city hospital', 'in Central Park', 'at a local school'], a: 1, why: "Penyelenggaranya rumah sakit, tapi tempatnya 'in Central Park' (jebakan A)." },
          { q: 'The fair finishes at', o: ['9 a.m.', '12 p.m.', '2 p.m.'], a: 2, why: "'From nine in the morning until two in the afternoon.'" },
          { q: 'What can visitors get for free?', o: ['a blood pressure check', 'a full medical examination', 'vitamins'], a: 0, why: "'Nurses will check your blood pressure and blood sugar at no cost.'" },
          { q: 'Visitors are advised to', o: ['arrive early', 'take the bus', 'bring their own food'], a: 1, why: "Parkir terbatas, jadi 'visitors are advised to take the bus'." },
          { q: 'To get a free eye test, people must', o: ['register online before Friday', "bring a doctor's letter", 'be under eighteen'], a: 0, why: "'Should register online before Friday.'" },
        ],
      },
      {
        title: 'Kuliah: alat kesehatan wearable (Part 4)', part: 4,
        instr: 'Lengkapi catatan. Tulis SATU KATA untuk tiap jawaban.',
        lines: [
          ['M', "Today I'd like to talk about wearable health devices. These are small electronic devices, such as smartwatches, that people wear on their bodies. Most of them use optical sensors, which shine green light into the skin to measure heart rate. The light is absorbed by blood, so changes in the reflected light show each heartbeat. Some newer devices can also estimate the amount of oxygen in the blood. However, these measurements are less accurate when the user is moving quickly, because movement creates noise in the signal. For this reason, doctors still use medical equipment for diagnosis. In the future, researchers hope that wearables will warn patients about health problems before symptoms appear."],
        ],
        qs: [
          { q: 'Most wearables use ______ sensors.', a: ['optical'], why: "'Most of them use optical sensors.'" },
          { q: 'The sensors shine ______ light into the skin.', a: ['green'], why: "'Which shine green light into the skin.'" },
          { q: 'Some devices can estimate the amount of ______ in the blood.', a: ['oxygen'], why: "'Estimate the amount of oxygen in the blood.'" },
          { q: 'Measurements are less accurate when the user is ______ quickly.', a: ['moving'], why: "'When the user is moving quickly.'" },
          { q: 'Movement creates ______ in the signal.', a: ['noise'], why: "'Movement creates noise in the signal.'" },
        ],
      },
      {
        title: 'Tanya kamar sewaan (Part 1)', part: 1,
        instr: 'Lengkapi formulir. Tulis SATU KATA dan/atau SATU ANGKA untuk tiap jawaban.',
        lines: [
          ['W', 'Hello, Greenway Lettings. Sarah speaking.'],
          ['M', "Hi, I'm calling about the room you advertised on Park Road."],
          ['W', "Ah yes, the room in the shared house. It's still available."],
          ['M', 'Great. How much is the rent?'],
          ['W', "It's five hundred and twenty pounds a month. That includes water and the internet, but electricity is extra."],
          ['M', 'OK. And how many people live in the house?'],
          ['W', 'Four others, all postgraduate students.'],
          ['M', 'That sounds quiet. Is there anywhere to keep a bicycle?'],
          ['W', "Yes, there's a shed in the garden."],
          ['M', 'Perfect. Could I come and see the room?'],
          ['W', 'Sure. How about Thursday at half past five?'],
          ['M', "That works. My name's Ahmed Rahman. That's R, A, H, M, A, N."],
        ],
        qs: [
          { q: 'Address: ______ Road', a: ['park'], why: "'The room you advertised on Park Road.'" },
          { q: 'Monthly rent: £______', a: ['520', 'five hundred and twenty'], why: "'Five hundred and twenty pounds a month.'" },
          { q: 'Not included in the rent: ______', a: ['electricity'], why: "Air dan internet sudah termasuk, 'but electricity is extra'." },
          { q: 'Bicycles can be kept in the ______', a: ['shed', 'garden shed'], why: "'There's a shed in the garden.' Jawabannya shed, bukan garden." },
          { q: 'Viewing day: ______', a: ['thursday'], why: "'How about Thursday at half past five?'" },
          { q: "Caller's surname: ______", a: ['rahman'], why: 'Dia mengeja: R-A-H-M-A-N.' },
        ],
      },
      {
        title: 'Briefing relawan festival (Part 2)', part: 2,
        instr: 'Pilih jawaban yang benar: A, B, atau C.',
        lines: [
          ['M', "Thanks for volunteering at this year's Harbour Food Festival. I'll quickly go through the main points. The festival runs for three days, from Friday to Sunday, but most of you will work only one shift. Shifts are five hours long, and you'll get a free lunch voucher for each one. Please come to the volunteer tent, which is behind the main stage, at least fifteen minutes before your shift begins. You'll collect your orange T-shirt there. Please don't wear your own festival clothes, because visitors need to recognise you easily. Most of you will help at the information points, giving directions and answering questions, and a smaller group will work at the recycling stations. If it rains, the festival will continue, but the cooking demonstrations will move into the town hall. Finally, if you can't come to your shift, please send a message to the volunteer coordinator, Maria, as early as possible, rather than calling the main office."],
        ],
        qs: [
          { q: 'How long is each shift?', o: ['five hours', 'three hours', 'all day'], a: 0, why: "'Shifts are five hours long.' Angka tiga itu jumlah hari festival." },
          { q: 'Where is the volunteer tent?', o: ['next to the main stage', 'opposite the town hall', 'behind the main stage'], a: 2, why: "'The volunteer tent, which is behind the main stage.'" },
          { q: 'Volunteers must wear', o: ['an orange T-shirt', 'their own festival clothes', 'a name badge'], a: 0, why: "'You'll collect your orange T-shirt there. Please don't wear your own festival clothes.'" },
          { q: 'What will happen if it rains?', o: ['The festival will be cancelled.', 'The cooking demonstrations will move indoors.', 'All shifts will be shorter.'], a: 1, why: "'The festival will continue, but the cooking demonstrations will move into the town hall.'" },
          { q: 'Volunteers who cannot come to their shift should', o: ['call the main office', 'find another volunteer', 'send a message to Maria'], a: 2, why: "'Send a message to the volunteer coordinator, Maria... rather than calling the main office.'" },
        ],
      },
      {
        title: 'Masukan presentasi dari dosen (Part 3)', part: 3,
        instr: 'Pilih jawaban yang benar: A, B, atau C.',
        lines: [
          ['W', "So, Tom, let's talk about your presentation on renewable energy. Overall, I thought it was well organised."],
          ['M', 'Thanks. I was worried it was too long.'],
          ['W', 'Actually, the length was fine. You finished within the twelve minutes. My main concern was the slides. Some of them had far too much text.'],
          ['M', 'Yes, I noticed people were reading instead of listening to me.'],
          ['W', 'Exactly. Try to use one key idea per slide, with a chart or a picture to support it.'],
          ['M', 'OK. What about my speaking?'],
          ['W', 'You spoke clearly, but quite fast at the beginning. I think you were nervous. It got better after the first few minutes.'],
          ['M', "That's true. I practised at home, but only by myself."],
          ['W', "Next time, practise in front of a friend. It's much closer to the real situation. And one more thing: one of the websites you used for the statistics on solar power isn't very reliable."],
          ['M', 'Should I use journal articles instead?'],
          ['W', "Yes, or reports from international energy organisations. They're updated regularly."],
        ],
        qs: [
          { q: 'What did the tutor think about the length of the presentation?', o: ['It was too long.', 'It was acceptable.', 'It was too short.'], a: 1, why: "Tom khawatir kepanjangan, tapi dosennya bilang 'the length was fine'." },
          { q: "What was the tutor's main criticism of the slides?", o: ['They contained too much text.', 'They had too many charts.', 'They were difficult to see.'], a: 0, why: "'Some of them had far too much text.'" },
          { q: 'When did Tom speak too quickly?', o: ['throughout the presentation', 'while answering questions', 'at the start'], a: 2, why: "'Quite fast at the beginning... It got better after the first few minutes.'" },
          { q: 'The tutor suggests that Tom should practise', o: ['with a friend', 'by recording himself', 'in the lecture room'], a: 0, why: "'Next time, practise in front of a friend.'" },
          { q: "Why does the tutor question one of Tom's sources?", o: ['It was too old.', 'It was too technical.', 'It was not reliable.'], a: 2, why: "Salah satu website-nya 'isn't very reliable'." },
        ],
      },
      {
        title: 'Rencana survei kantin (Part 3)', part: 3,
        instr: 'Lengkapi catatan. Tulis SATU KATA dan/atau SATU ANGKA untuk tiap jawaban.',
        lines: [
          ['M', "Jenny, have you thought about how we're going to do the survey for our marketing assignment?"],
          ['W', "I think we should focus on the campus canteen. Everyone uses it, so it'll be easy to find people."],
          ['M', 'Good idea. Should we do it online or face to face?'],
          ['W', "Online surveys are quicker, but last term hardly anyone replied to them. I'd rather stand outside the canteen at lunchtime and ask people directly."],
          ['M', 'Fair enough. How many people should we aim for?'],
          ['W', "The lecturer said at least fifty, but let's try for eighty, in case some answers are incomplete."],
          ['M', 'OK. And what should we ask about? Prices, obviously.'],
          ['W', "Yes, and the choice of food. A lot of students complain that there aren't enough vegetarian options."],
          ['M', 'Right. What about the opening hours? The canteen closes at three, which is quite early.'],
          ['W', "Good point, let's include that too. Then we can put the results into a spreadsheet and make some charts for the report."],
        ],
        qs: [
          { q: 'Location: outside the campus ______', a: ['canteen'], why: "'Stand outside the canteen at lunchtime.'" },
          { q: 'Method: ask people directly at ______', a: ['lunchtime', 'lunch time', 'lunch'], why: "Survei online jarang dibalas, jadi mereka tanya langsung 'at lunchtime'." },
          { q: 'Target number of people: ______', a: ['80', 'eighty'], why: "Dosen minta minimal 50, tapi mereka 'try for eighty'." },
          { q: 'Many students want more ______ options.', a: ['vegetarian'], why: "'There aren't enough vegetarian options.'" },
          { q: 'The canteen closes at ______ p.m.', a: ['3', 'three', '3.00', '3:00'], why: "'The canteen closes at three.'" },
        ],
      },
      {
        title: 'Kuliah: pulau panas perkotaan (Part 4)', part: 4,
        instr: 'Lengkapi catatan. Tulis SATU KATA untuk tiap jawaban.',
        lines: [
          ['W', "In today's lecture, we'll look at the urban heat island effect. This term describes the way cities are often several degrees warmer than the countryside around them, especially at night. There are three main causes. First, materials such as concrete and asphalt absorb heat from the sun during the day and release it slowly after dark. Second, cities have less vegetation. Trees and plants cool the air because water evaporates from their leaves. Third, cars, air conditioners and factories all produce waste heat. The effect is not just uncomfortable. It increases energy use, because people run air conditioners for longer, and it can be dangerous for elderly people during heatwaves. Fortunately, there are solutions. Painting roofs white reflects more sunlight, and planting trees along streets provides shade. Some cities are also building green roofs, which are covered with plants."],
        ],
        qs: [
          { q: 'Cities are warmer than the countryside, especially at ______.', a: ['night'], why: "'Several degrees warmer... especially at night.'" },
          { q: 'Concrete and asphalt ______ heat during the day.', a: ['absorb'], why: "'Concrete and asphalt absorb heat from the sun during the day.'" },
          { q: 'Plants cool the air when water evaporates from their ______.', a: ['leaves'], why: "'Water evaporates from their leaves.'" },
          { q: 'The effect increases ______ use.', a: ['energy'], why: "'It increases energy use, because people run air conditioners for longer.'" },
          { q: 'Painting roofs ______ reflects more sunlight.', a: ['white'], why: "'Painting roofs white reflects more sunlight.'" },
          { q: 'Green roofs are covered with ______.', a: ['plants'], why: "'Green roofs, which are covered with plants.'" },
        ],
      },
      {
        title: 'Kuliah: sejarah vaksinasi (Part 4)', part: 4,
        instr: 'Lengkapi catatan. Tulis SATU KATA dan/atau SATU ANGKA untuk tiap jawaban.',
        lines: [
          ['M', "Today we're going to look at the early history of vaccination. In the eighteenth century, smallpox was one of the most feared diseases in the world. An English doctor, Edward Jenner, noticed that milkmaids who had caught cowpox, a mild disease from cows, rarely became ill with smallpox. In 1796, he tested this idea by taking material from a cowpox sore and putting it into a small cut on the arm of a young boy. A few weeks later, he exposed the boy to smallpox, and the boy did not become sick. Jenner called his method vaccination, from the Latin word vacca, which means cow. At first, many people were suspicious of the idea, and some cartoons even showed patients growing parts of a cow. However, the method spread quickly across Europe and beyond. Nearly two centuries later, after a worldwide vaccination campaign, the World Health Organization declared in 1980 that smallpox had been eradicated. It is still the only human disease that has been completely eliminated."],
        ],
        qs: [
          { q: 'Jenner noticed that ______ who had caught cowpox rarely got smallpox.', a: ['milkmaids', 'milkmaid'], why: "'Milkmaids who had caught cowpox... rarely became ill with smallpox.'" },
          { q: 'Year of his first test: ______', a: ['1796'], why: "'In 1796, he tested this idea.'" },
          { q: 'The Latin word vacca means ______.', a: ['cow'], why: "'The Latin word vacca, which means cow.'" },
          { q: 'At first, many people were ______ of the method.', a: ['suspicious'], why: "'At first, many people were suspicious of the idea.'" },
          { q: 'Smallpox was declared eradicated in ______.', a: ['1980'], why: "'The World Health Organization declared in 1980 that smallpox had been eradicated.'" },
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
      {
        title: 'The Rise of Telemedicine',
        text: [
          'Telemedicine is the use of digital technology, such as video calls and mobile apps, to provide health care at a distance. Although the idea is not new, it grew rapidly in 2020, when many clinics closed their doors to reduce the spread of COVID-19. Patients who could not visit a doctor in person were able to receive advice from home.',
          'Supporters argue that telemedicine saves time and money, especially for people in rural areas who would otherwise travel long distances to reach a hospital. It also allows specialists in large cities to advise doctors in small towns. In Indonesia, a country of thousands of islands, this could make expert care available to many more people.',
          'However, telemedicine has limits. A doctor cannot perform a physical examination through a screen, and some conditions are easily missed without one. In addition, the service depends on a stable internet connection, which is still unavailable in some remote areas. Experts therefore see telemedicine as a complement to traditional care rather than a replacement.',
        ],
        qs: [
          { q: 'Telemedicine was invented in 2020.', o: TFNG, a: 1, why: "Paragraf 1: 'the idea is not new', yang terjadi di 2020 adalah pertumbuhannya." },
          { q: 'Many clinics closed in 2020 to reduce the spread of COVID-19.', o: TFNG, a: 0, why: "Paragraf 1: 'many clinics closed their doors to reduce the spread of COVID-19'." },
          { q: 'Most Indonesian hospitals already offer telemedicine services.', o: TFNG, a: 2, why: "Teks cuma bilang telemedicine 'could make expert care available'; jumlah rumah sakit yang menyediakan tidak dibahas." },
          { q: 'A doctor can carry out a full physical examination through a video call.', o: TFNG, a: 1, why: "Paragraf 3: 'A doctor cannot perform a physical examination through a screen'." },
          { q: 'Some remote areas still lack a stable internet connection.', o: TFNG, a: 0, why: "Paragraf 3: koneksi stabil 'still unavailable in some remote areas'." },
          { q: 'According to experts, telemedicine should be seen as', o: ['a replacement for hospitals', 'an addition to traditional care', 'a temporary solution for pandemics', 'too expensive for rural areas'], a: 1, why: "Paragraf 3: 'a complement to traditional care rather than a replacement'." },
          { q: 'Telemedicine allows ______ in large cities to advise doctors in small towns. (ONE WORD)', a: ['specialists'], why: "Paragraf 2: 'allows specialists in large cities to advise doctors'." },
          { q: 'Indonesia is described as a country of thousands of ______. (ONE WORD)', a: ['islands'], why: "Paragraf 2: 'a country of thousands of islands'." },
        ],
      },
      {
        title: 'Why We Forget New Words',
        text: [
          'Anyone who has studied a foreign language knows the frustration of forgetting words that seemed familiar only a week earlier. In the 1880s, the German psychologist Hermann Ebbinghaus measured this process by memorising lists of nonsense syllables and testing himself at different intervals. He found that memory drops sharply at first and then declines more slowly. This pattern became known as the forgetting curve.',
          'Later research showed that the curve can be flattened. One of the most effective methods is spaced repetition: reviewing information just before it is likely to be forgotten, with the gaps between reviews becoming longer each time. Another is retrieval practice, which means trying to recall an answer instead of simply rereading it. Both methods require more effort than passive review, but this effort appears to make memories stronger.',
          'Many language apps now build these principles into their design, scheduling short daily reviews of vocabulary that a learner has found difficult. Even so, researchers point out that using new words in real conversation remains one of the best ways to remember them, because it links each word to a meaningful situation.',
        ],
        qs: [
          { q: 'Ebbinghaus tested his memory using real German words.', o: TFNG, a: 1, why: "Paragraf 1: dia memakai 'nonsense syllables' (suku kata tanpa arti)." },
          { q: 'Ebbinghaus found that memory falls quickly at first and then more slowly.', o: TFNG, a: 0, why: "Paragraf 1: 'memory drops sharply at first and then declines more slowly'." },
          { q: "Ebbinghaus's experiments were repeated by other psychologists in the 1990s.", o: TFNG, a: 2, why: "Teks menyebut 'later research', tapi tidak bilang ada pengulangan eksperimen di tahun 1990-an." },
          { q: 'Retrieval practice requires less effort than rereading.', o: TFNG, a: 1, why: "Paragraf 2: kedua metode 'require more effort than passive review'." },
          { q: 'Researchers believe real conversation helps learners remember new words.', o: TFNG, a: 0, why: "Paragraf 3: 'using new words in real conversation remains one of the best ways to remember them'." },
          { q: 'In spaced repetition, the time between reviews', o: ['stays the same', 'becomes longer each time', 'becomes shorter each time', 'depends on the teacher'], a: 1, why: "Paragraf 2: 'with the gaps between reviews becoming longer each time'." },
          { q: "Ebbinghaus's pattern of memory loss is called the forgetting ______. (ONE WORD)", a: ['curve'], why: "Paragraf 1: 'This pattern became known as the forgetting curve.'" },
          { q: 'Trying to recall an answer instead of rereading it is called ______ practice. (ONE WORD)', a: ['retrieval'], why: "Paragraf 2: 'retrieval practice, which means trying to recall an answer'." },
        ],
      },
      {
        title: "Coffee's Long Journey to Indonesia",
        text: [
          'Coffee is now grown in more than fifty countries, but the plant most likely came from the highlands of Ethiopia. A popular legend tells of a goat herder who noticed that his animals became unusually lively after eating red berries from a certain bush, although there is no historical evidence that the story is true. By the fifteenth century, coffee was being grown and traded in Yemen, and coffee houses soon became popular meeting places across the Middle East.',
          "European traders were keen to break the Arab control of the coffee trade. At the end of the seventeenth century, the Dutch brought coffee plants to Java, and within a few decades the island was exporting beans to Europe. Coffee became so closely linked with the island that 'java' is still used as an informal word for coffee in American English. Under Dutch colonial rule, however, many Javanese farmers were forced to grow coffee and other export crops instead of food for their own families.",
          "Today Indonesia is one of the world's largest coffee producers. Most of its coffee is robusta, a hardy variety that grows well at lower altitudes, but the country is also known for high-quality arabica from regions such as Gayo in Aceh and Toraja in Sulawesi. Many of these beans are grown by smallholders who farm only one or two hectares, and researchers argue that helping these farmers adapt to changing rainfall will be essential for the industry's future.",
        ],
        qs: [
          { q: 'The coffee plant most likely originated in Ethiopia.', o: TFNG, a: 0, why: "Paragraf 1: 'the plant most likely came from the highlands of Ethiopia'." },
          { q: 'Historians have confirmed the story of the goat herder.', o: TFNG, a: 1, why: "Paragraf 1: 'there is no historical evidence that the story is true'." },
          { q: 'Coffee houses in the Middle East were mainly used by merchants.', o: TFNG, a: 2, why: "Teks cuma bilang coffee houses jadi 'popular meeting places'; siapa yang datang tidak disebut." },
          { q: 'The Dutch brought coffee plants to Java in the eighteenth century.', o: TFNG, a: 1, why: "Paragraf 2: 'at the end of the seventeenth century', bukan abad ke-18." },
          { q: 'Most of the coffee grown in Indonesia is arabica.', o: TFNG, a: 1, why: "Paragraf 3: 'Most of its coffee is robusta'. Arabica disebut sebagai yang berkualitas tinggi, bukan yang terbanyak." },
          { q: 'What does the writer say about Javanese farmers under Dutch rule?', o: ['They became wealthy from coffee exports.', 'Many were forced to grow export crops.', 'They refused to grow coffee.', 'They sold coffee directly to Europe.'], a: 1, why: "Paragraf 2: 'many Javanese farmers were forced to grow coffee and other export crops'." },
          { q: "'Java' is still an informal word for coffee in American ______. (ONE WORD)", a: ['english'], why: "Paragraf 2: 'an informal word for coffee in American English'." },
          { q: 'Robusta grows well at lower ______. (ONE WORD)', a: ['altitudes', 'altitude'], why: "Paragraf 3: 'a hardy variety that grows well at lower altitudes'." },
        ],
      },
      {
        title: 'Bacteria That Fight Back',
        text: [
          'When Alexander Fleming noticed in 1928 that a mould had killed the bacteria growing in one of his dishes, he could not have predicted how much medicine would change. Penicillin, the substance produced by the mould, became widely available in the 1940s and saved millions of lives. Infections that had once been deadly, such as pneumonia, could suddenly be cured in days.',
          'Yet Fleming himself warned of a problem. Bacteria reproduce very quickly, and a few may survive a dose of antibiotics because of small genetic differences. These survivors pass on their resistance, so a treatment that once worked can gradually become useless. The process speeds up when patients stop taking antibiotics too early, or when the drugs are used for viral infections such as colds, against which they have no effect.',
          'Large amounts of antibiotics are also given to farm animals, often to make them grow faster rather than to treat disease, and many scientists believe this practice should be strictly limited. At the same time, very few new antibiotics have been developed in recent decades, partly because they earn drug companies less money than medicines that patients take for many years. Without new drugs and more careful use of existing ones, experts fear that routine operations could once again become risky.',
        ],
        qs: [
          { q: 'Penicillin is a substance produced by a mould.', o: TFNG, a: 0, why: "Paragraf 1: 'Penicillin, the substance produced by the mould'." },
          { q: 'Fleming did not expect any problems with antibiotics.', o: TFNG, a: 1, why: "Paragraf 2: 'Fleming himself warned of a problem'." },
          { q: 'Antibiotics can cure colds.', o: TFNG, a: 1, why: "Paragraf 2: pilek itu infeksi virus, dan antibiotik 'have no effect' terhadapnya." },
          { q: 'Antibiotics are sometimes given to farm animals to help them grow faster.', o: TFNG, a: 0, why: "Paragraf 3: 'often to make them grow faster rather than to treat disease'." },
          { q: 'Pneumonia is now the most common bacterial infection.', o: TFNG, a: 2, why: 'Pneumonia cuma disebut sebagai contoh infeksi yang dulu mematikan; seberapa sering terjadi tidak dibahas.' },
          { q: 'Why have few new antibiotics been developed?', o: ['They are too difficult to test.', 'Governments have banned new research.', 'They earn less money than long-term medicines.', 'Bacteria no longer change.'], a: 2, why: "Paragraf 3: 'they earn drug companies less money than medicines that patients take for many years'." },
          { q: 'Some bacteria survive antibiotics because of small ______ differences. (ONE WORD)', a: ['genetic'], why: "Paragraf 2: 'because of small genetic differences'." },
          { q: 'Without new drugs, routine ______ could become risky again. (ONE WORD)', a: ['operations', 'operation'], why: "Paragraf 3: 'routine operations could once again become risky'." },
        ],
      },
      {
        title: 'Hands That Speak',
        text: [
          'Many hearing people assume that there is a single sign language used by deaf people all over the world. In fact, there are hundreds of different sign languages, and they have developed in much the same way as spoken languages: naturally, within communities of people who need to communicate. Each has its own vocabulary and grammar, and a signer from one country may not understand a signer from another.',
          'Sign languages also do not simply follow the spoken language of the country where they are used. American Sign Language, for example, is more closely related to French Sign Language than to British Sign Language, because a French teacher helped to found the first permanent school for deaf children in the United States in 1817. Grammar is expressed not only through the hands but also through facial expressions and the position of the body. Raising the eyebrows, for instance, can turn a statement into a question.',
          'In Indonesia, many deaf people use BISINDO, a sign language that grew out of everyday communication in deaf communities. For many years, however, schools taught SIBI, a system that follows Indonesian word order and adds signs for prefixes and suffixes. Many deaf Indonesians find SIBI slow and unnatural, and campaigners have called for BISINDO to be used more widely in education and on television.',
        ],
        qs: [
          { q: 'Deaf people around the world all use the same sign language.', o: TFNG, a: 1, why: "Paragraf 1: 'there are hundreds of different sign languages'." },
          { q: 'Sign languages developed naturally within communities.', o: TFNG, a: 0, why: "Paragraf 1: 'naturally, within communities of people who need to communicate'." },
          { q: 'American Sign Language is closely based on British Sign Language.', o: TFNG, a: 1, why: "Paragraf 2: ASL 'more closely related to French Sign Language than to British Sign Language'." },
          { q: 'Facial expressions can change the meaning of a sentence in sign language.', o: TFNG, a: 0, why: "Paragraf 2: mengangkat alis 'can turn a statement into a question'." },
          { q: 'SIBI was designed by deaf Indonesians.', o: TFNG, a: 2, why: 'Teks menjelaskan cara kerja SIBI, tapi tidak menyebut siapa yang merancangnya.' },
          { q: 'Why do many deaf Indonesians dislike SIBI?', o: ['It is only used on television.', 'It is too difficult to learn.', 'It feels slow and unnatural.', 'It has no signs for numbers.'], a: 2, why: "Paragraf 3: 'Many deaf Indonesians find SIBI slow and unnatural'." },
          { q: 'The first permanent school for deaf children in the US opened in ______. (NUMBER)', a: ['1817'], why: "Paragraf 2: 'the first permanent school for deaf children in the United States in 1817'." },
          { q: 'Raising the ______ can turn a statement into a question. (ONE WORD)', a: ['eyebrows', 'eyebrow'], why: "Paragraf 2: 'Raising the eyebrows... can turn a statement into a question'." },
        ],
      },
      {
        title: 'Warning the Coast',
        text: [
          'On 26 December 2004, a powerful earthquake off the coast of Sumatra caused a tsunami that killed more than 200,000 people in countries around the Indian Ocean. At the time, there was no warning system in the region, and many coastal communities had no idea that a wave was approaching until it reached the shore.',
          'In the years that followed, countries around the Indian Ocean built a regional warning network. Seismometers detect large earthquakes within minutes, while sensors on the sea floor and on floating buoys measure changes in sea level. In deep water, a tsunami can travel as fast as a passenger jet, but its height may be less than a metre, so ships far out at sea may not even notice it. The danger grows as the wave reaches shallow water near the coast, where it slows down and rises.',
          'However, technology alone cannot save every life. In 2018, a tsunami in the Sunda Strait was caused not by an earthquake but by part of the Anak Krakatau volcano collapsing into the sea, and it arrived without an official warning. Experts therefore stress the importance of public education. People living near the coast should know the natural warning signs, such as strong shaking or the sea suddenly moving back from the beach, and should move to high ground immediately rather than wait for an alarm.',
        ],
        qs: [
          { q: 'The 2004 tsunami affected only Indonesia.', o: TFNG, a: 1, why: "Paragraf 1: korbannya ada 'in countries around the Indian Ocean'." },
          { q: 'In 2004, the region had a warning system, but it failed.', o: TFNG, a: 1, why: "Paragraf 1: 'there was no warning system in the region'. Sistemnya belum ada, bukan gagal." },
          { q: 'Sensors on floating buoys measure changes in sea level.', o: TFNG, a: 0, why: "Paragraf 2: 'sensors on the sea floor and on floating buoys measure changes in sea level'." },
          { q: 'In deep water, a tsunami is usually taller than ten metres.', o: TFNG, a: 1, why: "Paragraf 2: di laut dalam tingginya 'may be less than a metre'." },
          { q: 'The 2018 Sunda Strait tsunami damaged several warning buoys.', o: TFNG, a: 2, why: 'Teks menyebut tsunami 2018 datang tanpa peringatan resmi, tapi tidak membahas kerusakan pelampung.' },
          { q: 'According to experts, people living near the coast should', o: ['wait for an official alarm', 'stay inside their houses', 'go down to the beach to check the sea', 'move to high ground immediately'], a: 3, why: "Paragraf 3: 'should move to high ground immediately rather than wait for an alarm'." },
          { q: 'Large earthquakes are detected by ______. (ONE WORD)', a: ['seismometers', 'seismometer'], why: "Paragraf 2: 'Seismometers detect large earthquakes within minutes'." },
          { q: 'As a tsunami reaches shallow water, it slows down and ______. (ONE WORD)', a: ['rises'], why: "Paragraf 2: 'where it slows down and rises'." },
        ],
      },
      {
        title: 'Should Homework Be Banned?',
        instr: 'YES = sesuai pendapat penulis, NO = bertentangan dengan pendapat penulis, NOT GIVEN = penulis tidak membahasnya. Isian: ambil kata dari bacaan.',
        text: [
          'Every few years, someone suggests that schools should stop giving homework altogether. I understand the frustration behind this idea. Many children spend hours each evening on worksheets that seem to have little purpose, and tired parents end up arguing with them at the kitchen table. However, I believe that banning homework would be a mistake.',
          'The problem is not homework itself but badly designed homework. A short task that asks students to practise something they learned that day, or to read a book they have chosen themselves, can be valuable. Long assignments that simply repeat classroom exercises, on the other hand, mostly teach children to dislike learning. In my view, primary school pupils should rarely have more than twenty minutes of homework a night.',
          'Some argue that homework is unfair because not every child has a quiet place to study at home. This is a serious point, but the solution is to provide study spaces in schools and libraries, not to remove homework for everyone. Teachers, too, need support: marking takes time, and few teachers have been trained in how to set effective homework.',
        ],
        qs: [
          { q: 'The writer understands why some people want to ban homework.', o: YNNG, a: 0, why: "Paragraf 1: 'I understand the frustration behind this idea.'" },
          { q: 'The writer thinks homework should be banned.', o: YNNG, a: 1, why: "Paragraf 1: 'I believe that banning homework would be a mistake.'" },
          { q: 'Reading a book the student has chosen can be useful homework.', o: YNNG, a: 0, why: "Paragraf 2: 'to read a book they have chosen themselves, can be valuable'." },
          { q: 'Primary school pupils should usually do at least an hour of homework a night.', o: YNNG, a: 1, why: "Paragraf 2: 'should rarely have more than twenty minutes of homework a night'." },
          { q: 'Homework improves exam results in secondary school.', o: YNNG, a: 2, why: 'Penulis sama sekali tidak membahas nilai ujian atau sekolah menengah.' },
          { q: 'What does the writer suggest for children without a quiet place to study at home?', o: ['They should not be given homework.', 'Schools and libraries should provide study spaces.', 'Parents should build a study room.', 'Teachers should visit their homes.'], a: 1, why: "Paragraf 3: 'the solution is to provide study spaces in schools and libraries'." },
          { q: 'Long assignments that repeat classroom exercises teach children to ______ learning. (ONE WORD)', a: ['dislike'], why: "Paragraf 2: 'mostly teach children to dislike learning'." },
          { q: 'Few teachers have been ______ in how to set effective homework. (ONE WORD)', a: ['trained'], why: "Paragraf 3: 'few teachers have been trained in how to set effective homework'." },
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
      'Some people believe that university students should be required to do unpaid community work as part of their studies. To what extent do you agree or disagree?',
      'In many cities, the cost of housing is rising quickly. What are the causes of this problem, and what measures could be taken to solve it?',
      'Some people think that online learning will eventually replace traditional classrooms. To what extent do you agree or disagree?',
      'Many people believe that scientific research should be funded mainly by governments rather than by private companies. Discuss both views and give your own opinion.',
      'Nowadays, many people buy cheap clothes that they only wear a few times. What problems does this cause, and how can they be solved?',
      'Some people think the most important thing in a job is a high salary. Others believe job satisfaction matters more. Discuss both views and give your own opinion.',
    ],
    speaking: {
      p1: [
        { topic: 'Hometown', qs: ['Where is your hometown?', 'What do you like most about it?', 'Has it changed much in recent years?'] },
        { topic: 'Study', qs: ['Do you work or are you a student?', 'Why did you choose your major?', 'What is the most difficult part of your studies?'] },
        { topic: 'Free time', qs: ['What do you usually do in your free time?', 'Do you prefer spending free time alone or with friends?', 'Is there a new hobby you would like to try?'] },
        { topic: 'Food', qs: ['What kind of food do you like?', 'Do you often cook at home?', 'Is there any food you disliked as a child but enjoy now?'] },
        { topic: 'Weather', qs: ['What is the weather like in your hometown?', 'Do you prefer hot or cold weather? Why?', 'Does the weather ever affect your mood?'] },
        { topic: 'Technology', qs: ['How often do you use your phone each day?', 'Which apps do you use the most?', 'Do you think you spend too much time online?'] },
        { topic: 'Music', qs: ['What kind of music do you like?', 'Did you learn to play an instrument as a child?', 'Do you prefer listening to music alone or with other people?'] },
        { topic: 'Sport', qs: ['Do you play any sports?', 'Which sport is popular in your country?', 'Did you do more sport when you were younger?'] },
      ],
      p2: [
        { card: 'Describe a skill you learned that you think is useful.', points: ['what the skill is', 'when and how you learned it', 'how often you use it', 'and explain why you think it is useful.'], p3: ['Why do some adults find it hard to learn new skills?', 'Should schools teach more practical skills? Why or why not?'] },
        { card: 'Describe a place you visited that you would like to visit again.', points: ['where it is', 'when you went there', 'what you did there', 'and explain why you would like to go back.'], p3: ['How has tourism changed in your country in recent years?', 'What are the disadvantages of tourism for local people?'] },
        { card: 'Describe a person who has influenced you.', points: ['who the person is', 'how you know them', 'what they did', 'and explain how they influenced you.'], p3: ['Who has more influence on young people today, parents or celebrities?', 'What qualities make a good role model?'] },
        { card: 'Describe a piece of technology you use every day.', points: ['what it is', 'when you started using it', 'what you use it for', 'and explain how your life would be different without it.'], p3: ['Do you think people depend too much on technology?', 'How might technology change education in the future?'] },
        { card: 'Describe a book or film that made you think.', points: ['what it was', 'when you read or watched it', 'what it was about', 'and explain why it made you think.'], p3: ['Do people read less than they used to? Why?', 'Should films be used to teach history in schools?'] },
        { card: 'Describe a time you helped someone.', points: ['who you helped', 'when it happened', 'how you helped them', 'and explain how you felt afterwards.'], p3: ['Why do some people enjoy helping others?', 'Should schools encourage students to do volunteer work?'] },
        { card: 'Describe a goal you want to achieve in the future.', points: ['what the goal is', 'when you set it', 'what you are doing to achieve it', 'and explain why it is important to you.'], p3: ['Is it better to have short-term or long-term goals?', 'Why do some people give up on their goals?'] },
        { card: 'Describe a time you were very busy.', points: ['when it was', 'what you had to do', 'how you managed your time', 'and explain how you felt about being so busy.'], p3: ['Why are people busier today than in the past?', 'What can companies do to reduce stress at work?'] },
      ],
    },
  };

  // Skenario ngobrol. "script" = versi terpandu tanpa AI: tiap giliran ada tugas (bahasa Indonesia),
  // contoh ucapan yang diterima, dan balasan lawan bicara. Skenario tanpa script cuma bisa lewat AI.
  const TALK = [
    {
      id: 'cafe', title: 'Pesan di kafe', desc: 'Pesan minuman dan makanan, pilih dibawa pulang, lalu bayar.',
      role: 'a friendly barista at a coffee shop called Bean Corner',
      setting: 'The learner is a customer. Take their order: ask about drink size, hot or iced, food, eating in or taking away, and payment.',
      opener: 'Hi there! Welcome to Bean Corner. What can I get for you today?',
      script: [
        { task: 'Pesan satu es latte ukuran besar.', say: ['Can I have a large iced latte, please?', "I'd like a large iced latte, please.", 'A large iced latte, please.'], reply: 'Sure! Would you like anything to eat with that?' },
        { task: 'Bilang kamu mau satu croissant cokelat.', say: ["Yes, I'd like a chocolate croissant, please.", 'Can I have a chocolate croissant?', 'One chocolate croissant, please.'], reply: 'Great choice. Is that for here or to go?' },
        { task: 'Bilang pesanannya dibawa pulang.', say: ['To go, please.', 'Take away, please.', "It's to go, please."], reply: "Alright. That's fifty-five thousand rupiah. How would you like to pay?" },
        { task: 'Tanya apakah bisa bayar pakai kartu.', say: ['Can I pay by card?', 'Can I pay with a card?', 'Do you accept cards?'], reply: "Of course. Here's your receipt. Your order will be ready in five minutes." },
        { task: 'Ucapkan terima kasih.', say: ['Thank you very much.', 'Thanks a lot.', 'Thank you so much.'], reply: 'Enjoy your drink! Have a nice day!' },
      ],
    },
    {
      id: 'directions', title: 'Tanya arah', desc: 'Kamu nyasar di kota luar negeri dan tanya jalan ke stasiun.',
      role: 'a friendly local person on a busy street in Sydney',
      setting: 'The learner is a tourist who is lost. Help them find places, give simple directions and suggest transport.',
      opener: 'Hi, you look a bit lost. Can I help you?',
      script: [
        { task: 'Bilang kamu lagi cari stasiun kereta.', say: ["Yes, I'm looking for the train station.", 'Where is the train station?', 'Can you tell me where the train station is?'], reply: 'Sure. Go straight down this road and turn right at the traffic lights.' },
        { task: 'Tanya apakah jauh dari sini.', say: ['Is it far from here?', 'Is it far?', 'How far is it?'], reply: "Not really. It's about ten minutes on foot." },
        { task: 'Tanya apakah ada bus ke sana.', say: ['Is there a bus to the station?', 'Can I take a bus there?', 'Is there a bus?'], reply: 'Yes, bus number twelve stops right over there, across the street.' },
        { task: 'Pastikan lagi: bus nomor dua belas, kan?', say: ['Bus number twelve, right?', 'So, bus number twelve?', 'Number twelve, okay.'], reply: "That's right. You can't miss it!" },
        { task: 'Ucapkan terima kasih atas bantuannya.', say: ['Thank you for your help.', 'Thanks for your help.', 'Thank you so much for helping me.'], reply: 'No problem. Enjoy your trip!' },
      ],
    },
    {
      id: 'hotel', title: 'Check-in hotel', desc: 'Check-in, serahkan paspor, tanya sarapan dan Wi-Fi.',
      role: 'a polite receptionist at the Harbour Hotel',
      setting: 'The learner is a guest checking in. Confirm the booking, ask for the passport, explain the room and answer questions about the hotel.',
      opener: 'Good evening, welcome to the Harbour Hotel. How can I help you?',
      script: [
        { task: 'Bilang kamu mau check-in dan sudah reservasi.', say: ["I'd like to check in, please. I have a reservation.", 'Hi, I have a reservation and I would like to check in.', 'I want to check in, please.'], reply: 'Of course. May I see your passport, please?' },
        { task: 'Serahkan paspor sambil bilang "ini dia".', say: ['Here you are.', 'Here it is.', 'Sure, here you are.'], reply: "Thank you. You're staying for two nights in a double room, is that correct?" },
        { task: 'Bilang betul.', say: ["Yes, that's correct.", "Yes, that's right.", "That's correct."], reply: 'Perfect. Your room is on the fifth floor. Do you have any questions?' },
        { task: 'Tanya jam berapa sarapan.', say: ['What time is breakfast?', 'When is breakfast served?', 'What time does breakfast start?'], reply: 'Breakfast is served from six to ten in the restaurant on the ground floor.' },
        { task: 'Tanya password Wi-Fi.', say: ['What is the Wi-Fi password?', 'What is the wifi password?', 'Could you tell me the Wi-Fi password?'], reply: "It's printed on your key card. Enjoy your stay!" },
      ],
    },
    {
      id: 'doctor', title: 'Ke dokter', desc: 'Jelaskan keluhanmu ke dokter dan tanya soal obat.',
      role: 'a calm general practitioner (doctor) at a clinic',
      setting: 'The learner is a patient. Ask about their symptoms, how long they have had them and any allergies, then give simple advice. Do not give real medical diagnoses beyond common-cold-level advice.',
      opener: 'Good morning. Please have a seat. What seems to be the problem?',
      script: [
        { task: 'Bilang kamu sakit kepala dan demam.', say: ['I have a headache and a fever.', "I've got a headache and a fever.", 'I have a fever and a headache.'], reply: "I'm sorry to hear that. How long have you felt like this?" },
        { task: 'Bilang sudah dua hari.', say: ["I've felt like this for two days.", 'For two days.', 'About two days.'], reply: 'I see. Do you have any other symptoms, like a cough or a sore throat?' },
        { task: 'Bilang tenggorokanmu juga sakit.', say: ['Yes, I have a sore throat too.', 'My throat hurts as well.', 'Yes, I also have a sore throat.'], reply: 'Okay. Are you allergic to any medicine?' },
        { task: 'Bilang kamu nggak punya alergi.', say: ["No, I'm not allergic to anything.", "No, I don't have any allergies.", "No, I'm not."], reply: "Good. I'll give you some medicine. Take it twice a day after meals and get plenty of rest." },
        { task: 'Tanya kapan harus balik kalau belum sembuh.', say: ["When should I come back if I don't feel better?", "Should I come back if it doesn't get better?", 'When should I come back?'], reply: "If you don't feel better in three days, come back and see me. Get well soon!" },
      ],
    },
    {
      id: 'interview', title: 'Wawancara magang', desc: 'Interview magang di perusahaan alat kesehatan.',
      role: 'an HR interviewer at a medical device company',
      setting: 'The learner is a university student applying for an internship. Ask typical interview questions one at a time: background, motivation, a past project, strengths and weaknesses, and their questions.',
      opener: 'Hello, thanks for coming in today. Could you start by telling me a little about yourself?',
      script: [
        { task: 'Perkenalkan diri: mahasiswa teknik biomedis tahun ketiga.', say: ["I'm a third-year biomedical engineering student.", 'I am a biomedical engineering student in my third year.', "I'm in my third year of biomedical engineering."], reply: 'Great. Why are you interested in this internship?' },
        { task: 'Bilang kamu ingin belajar cara alat medis dirancang.', say: ['I want to learn how medical devices are designed.', "I'd like to learn how medical devices are designed.", 'Because I want to learn how medical devices are made.'], reply: 'Can you tell me about a project you have worked on?' },
        { task: 'Ceritakan: kamu membuat sensor gas sederhana untuk tugas akhir.', say: ['I built a simple gas sensor for my final project.', 'For my final project, I built a simple gas sensor.', 'I made a simple gas sensor for my final project.'], reply: 'Interesting. What is your biggest strength?' },
        { task: 'Bilang kelebihan terbesarmu adalah memecahkan masalah.', say: ['My biggest strength is solving problems.', "I'm good at solving problems.", 'My strength is problem solving.'], reply: 'Thank you. Do you have any questions for us?' },
        { task: 'Tanya kapan kamu bakal dapat kabar.', say: ['When will I hear back from you?', 'When can I expect to hear from you?', 'When will I know the result?'], reply: "We'll contact you by the end of next week. Thanks again for your time!" },
      ],
    },
    {
      id: 'friend', title: 'Kenalan mahasiswa asing', desc: 'Ngobrol santai dengan Emma, mahasiswa pertukaran dari Australia.',
      role: 'Emma, a cheerful exchange student from Australia who has just arrived at an Indonesian university',
      setting: 'Have a friendly, casual chat with the learner, a local student. Talk about studies, hobbies, food and places around campus.',
      opener: "Hi! I'm Emma. I just arrived from Australia. Are you a student here?",
      script: [
        { task: 'Bilang iya, kamu kuliah teknik biomedis di sini.', say: ['Yes, I study biomedical engineering here.', "Yes, I'm a biomedical engineering student here.", "Yes, I'm studying biomedical engineering."], reply: "Cool! I'm studying marine biology. How long have you been studying here?" },
        { task: 'Bilang sudah dua tahun.', say: ["I've been studying here for two years.", 'For two years.', 'About two years.'], reply: 'Nice. What do you like to do on weekends?' },
        { task: 'Bilang kamu suka ke pantai dan main futsal.', say: ['I like going to the beach and playing futsal.', 'I usually go to the beach and play futsal.', 'I like to go to the beach and play futsal.'], reply: 'That sounds fun! Is there a good place to eat near campus?' },
        { task: 'Rekomendasikan tempat nasi goreng enak dekat gerbang.', say: ["There's a good fried rice place near the gate.", 'You should try the fried rice near the gate.', 'There is a small restaurant near the gate with great fried rice.'], reply: "Awesome, I'd love to try it. Maybe we could go together sometime?" },
        { task: 'Setuju, ajak besok setelah kelas.', say: ['Sure, how about tomorrow after class?', "Sure! Let's go tomorrow after class.", "Of course, let's go tomorrow after class."], reply: 'Perfect! See you tomorrow then!' },
      ],
    },
    {
      id: 'ielts', title: 'Simulasi IELTS Speaking', desc: 'Examiner AI menanyakan Part 1, cue card Part 2, lalu diskusi Part 3.',
      role: 'a professional IELTS Speaking examiner named Sarah',
      setting: 'Run a short IELTS Speaking test. Start with 3–4 Part 1 questions about familiar topics, one at a time. Then give a Part 2 cue card topic and ask the candidate to talk about it for one to two minutes. Finish with 2–3 Part 3 discussion questions. Behave like a real examiner: no feedback during the test.',
      opener: "Good morning. My name is Sarah and I'll be your examiner today. Can you tell me your full name, please?",
    },
    {
      id: 'tutor', title: 'Ngobrol bebas', desc: 'Ngobrol topik apa aja dengan tutor yang sabar.',
      role: 'a warm, encouraging English tutor',
      setting: 'Have a free conversation about any topic the learner chooses. Ask follow-up questions and now and then introduce one useful new word or phrase.',
      opener: "Hi! I'm your English tutor. What would you like to talk about today?",
    },
  ];

  return { UNITS, IELTS, TALK };
})();
if (typeof module !== 'undefined') module.exports = LANCAR_CONTENT;
