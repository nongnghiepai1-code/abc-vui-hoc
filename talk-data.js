/* Live English chat with foreign friends. Turn kinds: 'q' = friend asks, kid picks an answer (3rd option is off-topic); 'a' = kid asks the friend (all 3 work). {n} = kid's name. */
const TALK = {
 friends:{
  emma:{name:'Emma', voice:'Samantha', flag:'🇺🇸', avatar:{skin:0,hair:5,hairC:3,face:0,eyes:1,top:5,topC:1,shoes:0,shoeC:5,acc:3,veh:0,bg:3,voice:2,freckles:true}},
  jack:{name:'Jack', voice:'Reed (Tiếng Anh (Mỹ))', flag:'🇺🇸', avatar:{skin:1,hair:0,hairC:1,face:1,eyes:0,top:1,topC:3,shoes:0,shoeC:6,acc:4,veh:0,bg:1,voice:1,freckles:false}}
 },
 intro:{emma:"Hi! I'm Emma. Let's talk!", jack:"Hi! I'm Jack. Let's talk!"},
 wrong:["Hmm, that's a different answer. Let's try again!","Oops! Listen to my question again, please.","Not quite! Try another answer."],
 bye:{emma:"Great talking with you! Goodbye!", jack:"That was fun! See you soon!"},
 byeQ:["Time to go. Goodbye!",[["Goodbye!","See you tomorrow!"],["Bye bye! Have a nice day!","You too! Bye!"],["Good morning."]]],
 names:{'Ngọc Ý':'Ngoc Y','Ngọc Mỹ':'Ngoc My','Rubi':'Ruby','Dâu':'Dau'},
 topics:[
 /* ---------- grade 1 ---------- */
 {id:'hello',band:'1',who:'emma',emoji:'👋',title:'Hello!',turns:[
  ['q',"Hello! What's your name?",[["My name is {n}.","Nice to meet you!"],["I am {n}.","What a nice name!"],["I like apples."]]],
  ['q',"How are you today?",[["I am fine, thank you.","Great! I am happy too."],["I am happy.","That is wonderful!"],["It is a dog."]]],
  ['a',"Now you ask me a question!",[["How old are you?","I am seven years old."],["What is your favorite color?","I love pink!"],["Do you like cats?","Yes! I love cats."]]],
  ['q',"Do you like dogs?",[["Yes, I do.","Me too! Dogs are fun."],["No, I don't.","That is okay. I like cats too."],["I am six."]]]]},
 {id:'animals',band:'1',who:'emma',emoji:'🐶',title:'Animals',turns:[
  ['q',"Look! I have a pet. Do you have a pet?",[["Yes, I have a cat.","Cats are so cute!"],["No, I don't.","That is okay! You can play with my pet."],["I am nine."]]],
  ['q',"What is your favorite animal?",[["I like elephants.","Wow! Elephants are big."],["My favorite animal is a dog.","Dogs are my friends too."],["It is red."]]],
  ['a',"Ask me about my pet!",[["What is your pet's name?","His name is Bobby."],["Is it big or small?","It is small and fluffy."],["Can it jump?","Yes, it can jump high!"]]],
  ['q',"Can a bird fly?",[["Yes, it can.","That's right! Birds can fly."],["Yes, birds can fly.","Great job!"],["No, it is blue."]]]]},
 {id:'family',band:'1',who:'jack',emoji:'👨‍👩‍👧',title:'My family',turns:[
  ['q',"Hi! This is my family. Who is in your family?",[["My mom and my dad.","Nice! I love my mom and dad too."],["I have a sister.","Cool! I have a sister too."],["I like red."]]],
  ['q',"How many people are in your family?",[["Four people.","Four! That is a nice family."],["There are three people.","Three! Great."],["Yes, I do."]]],
  ['a',"Ask me about my family!",[["Do you have a brother?","Yes, I have a little brother."],["Who is this?","This is my grandma."],["Is your mom nice?","Yes, she is very nice."]]],
  ['q',"Do you love your family?",[["Yes, I do.","Me too! Family is the best."],["Yes, I love them.","That is so sweet!"],["It is a cat."]]]]},
 {id:'food',band:'1',who:'jack',emoji:'🍎',title:'Yummy food',turns:[
  ['q',"I am hungry! Do you like apples?",[["Yes, I do.","Me too! Apples are yummy."],["No, I don't.","That is okay. I like bananas too."],["I am seven."]]],
  ['q',"What do you like to eat?",[["I like rice.","Rice is great!"],["I like ice cream.","Wow! Ice cream is my favorite too."],["I am happy."]]],
  ['a',"Ask me about my food!",[["Do you like milk?","Yes! I drink milk every day."],["What is your favorite food?","I love pizza!"],["Do you like cake?","Yes, I do! Cake is sweet."]]],
  ['q',"Are you thirsty? Do you want some water?",[["Yes, please.","Here you are!"],["No, thank you.","No problem!"],["It is a book."]]]]},
 /* ---------- grade 5 ---------- */
 {id:'school',band:'5',who:'emma',emoji:'🏫',title:'My school',turns:[
  ['q',"Hi! I am a new friend. What is your name and how old are you?",[["My name is {n} and I am ten years old.","Nice to meet you! I am ten too."],["I am {n}. I am eleven.","Great! We are almost the same age."],["I go to school by bus."]]],
  ['q',"What is your favorite subject at school?",[["My favorite subject is English.","Cool! I love English too."],["I like Math the most.","Wow! Math is fun but hard for me."],["I usually get up at six."]]],
  ['a',"Now you can ask me about my school!",[["What time do you go to school?","I go to school at seven thirty."],["How do you go to school?","I go to school by bike."],["Who is your best friend?","My best friend is Lily."]]],
  ['q',"Where do you study?",[["I study at Hoa Binh Primary School.","That sounds like a nice school!"],["I study in a big school.","Big schools have many friends!"],["I like fish and chips."]]]]},
 {id:'hobbies',band:'5',who:'jack',emoji:'⚽',title:'My hobbies',turns:[
  ['q',"Hi! What do you like doing in your free time?",[["I like playing football.","Awesome! I like football too."],["I like reading comic books.","Great! Reading is a good hobby."],["It is on the table."]]],
  ['q',"How often do you play sports?",[["I play sports every day.","Wow! You are so active."],["I play sports twice a week.","That is a good habit."],["I am from Vietnam."]]],
  ['a',"Ask me about my hobbies!",[["What is your hobby?","My hobby is drawing."],["Can you swim?","Yes, I can swim very well."],["Do you like music?","Yes, I love music. I play the guitar."]]],
  ['q',"Would you like to play a game with me?",[["Yes, I'd love to.","Great! Let's play together."],["Sorry, I can't. I have homework.","That is okay. Maybe next time."],["I am twelve."]]]]},
 {id:'routine',band:'5',who:'emma',emoji:'⏰',title:'Daily routine',turns:[
  ['q',"What time do you get up every day?",[["I get up at six o'clock.","That is early! I get up at seven."],["I usually get up at half past six.","Nice! Good morning habit."],["I like pizza."]]],
  ['q',"What do you do after school?",[["I do my homework.","Good for you!"],["I play with my friends.","That sounds fun!"],["I am a student."]]],
  ['a',"Ask me about my day!",[["What time do you have dinner?","I have dinner at six thirty."],["Do you help your mom?","Yes, I help her cook."],["When do you go to bed?","I go to bed at nine."]]],
  ['q',"Do you brush your teeth before bed?",[["Yes, I do. Every night.","Excellent! Healthy teeth!"],["Yes, I brush my teeth twice a day.","Perfect! Me too."],["It is sunny today."]]]]},
 {id:'town',band:'5',who:'jack',emoji:'🏙️',title:'Around town',turns:[
  ['q',"Hi! I am lost. Where is the post office, please?",[["It is next to the bank.","Oh, I see it! Thank you!"],["Go straight and turn left.","Great! Thanks a lot!"],["I like bananas."]]],
  ['q',"Is there a park near your house?",[["Yes, there is a big park.","Lucky you! I love parks."],["No, there isn't.","That is okay. There is one near my house."],["I am eleven."]]],
  ['a',"Ask me about my town!",[["Where do you live?","I live in a small town."],["What is near your house?","There is a supermarket near my house."],["How do you go to the park?","I walk to the park."]]],
  ['q',"Would you like to visit my town?",[["Yes, I'd love to.","Great! Come and visit soon."],["Maybe next summer.","Sounds good! See you then."],["It is a red car."]]]]},
 /* ---------- grade 7 ---------- */
 {id:'holiday',band:'7',who:'emma',emoji:'✈️',title:'Holidays and travel',turns:[
  ['q',"Hi! Where did you go on your last holiday?",[["I went to Da Nang with my family.","That sounds wonderful! Did you like the beach?"],["We visited my grandparents in the countryside.","How nice! The countryside is so peaceful."],["I will go to school tomorrow."]]],
  ['q',"What did you do there?",[["We swam in the sea and ate delicious seafood.","That sounds amazing! I love seafood."],["I took many photos and went hiking.","Wow! Hiking is exciting."],["I don't like homework."]]],
  ['a',"Ask me about my travels!",[["Where would you like to travel next?","I would love to visit Vietnam!"],["Have you ever been to Asia?","No, I haven't, but I really want to go."],["What is your favorite place?","My favorite place is the mountains."]]],
  ['q',"What are you going to do this summer?",[["I am going to visit my cousins.","Great plan! Have fun."],["I'm going to learn how to swim.","Good idea! Swimming is useful."],["I was at home yesterday."]]]]},
 {id:'weather',band:'7',who:'jack',emoji:'🌦️',title:'Weather and plans',turns:[
  ['q',"Hi! What is the weather like in your city today?",[["It is sunny and a little hot.","Lucky you! It is cold and rainy here."],["It's cloudy and cool today.","Nice! That is perfect weather for a walk."],["I have two brothers."]]],
  ['q',"What is your favorite season, and why?",[["I like summer because I can go swimming.","Cool! Summer is great for the beach."],["My favorite season is spring because the flowers are beautiful.","I agree! Flowers make me happy."],["I get up at six."]]],
  ['a',"Ask me about my weather!",[["Does it snow in your city?","Yes, it snows a lot in winter!"],["What do you do when it rains?","I stay home and play video games."],["What is the weather like today?","It is windy and cold."]]],
  ['q',"Do you want to go on a picnic this weekend?",[["Yes, that sounds great! What should I bring?","Please bring some sandwiches and juice!"],["I'd love to, but it might rain.","Good point. Let's check the weather first."],["Because I like cats."]]]]},
 {id:'shopping',band:'7',who:'emma',emoji:'🛍️',title:'Shopping',turns:[
  ['q',"Welcome to my shop! How can I help you?",[["I'm looking for a T-shirt, please.","Sure! What size do you need?"],["Can I see that blue jacket, please?","Of course! Here you are."],["I live in a big house."]]],
  ['q',"It costs twenty dollars. Is that okay?",[["It's a little expensive. Do you have a cheaper one?","Yes, this one is fifteen dollars."],["That's fine. I'll take it.","Great choice! Thank you."],["I was born in May."]]],
  ['a',"Ask me about my shop!",[["What time does your shop open?","We open at nine o'clock."],["Can I try it on?","Yes, the fitting room is over there."],["Do you accept credit cards?","Yes, we do."]]],
  ['q',"Would you like anything else?",[["No, thank you. That's all.","Thank you for shopping with us!"],["Yes, I'd like some socks too.","Sure! The socks are over here."],["It is raining."]]]]},
 {id:'weekend',band:'7',who:'jack',emoji:'🎮',title:'Last weekend',turns:[
  ['q',"Hi! What did you do last weekend?",[["I played badminton with my friends.","Cool! Did you win?"],["I stayed at home and watched a movie.","Nice! What movie did you watch?"],["I will go there tomorrow."]]],
  ['q',"Did you have a good time?",[["Yes, I did. It was really fun.","I am glad to hear that!"],["Not really. I was tired.","Oh no! I hope you feel better."],["I like my school."]]],
  ['a',"Ask me about my weekend!",[["Where did you go last weekend?","I went to the zoo with my family."],["Who did you go with?","I went with my parents and my sister."],["What was the best part?","The best part was feeding the giraffes."]]],
  ['q',"What are you going to do next weekend?",[["I'm going to visit my grandparents.","That sounds lovely! Say hello to them."],["I'm going to study for my exams.","Good luck! You can do it."],["I went there yesterday."]]]]}
 ]
};
if (typeof module !== 'undefined') module.exports = TALK;
