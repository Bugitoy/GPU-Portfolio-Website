import type { ReactNode } from 'react';
import { Code, Note, Stats, Toc } from '../_study-talk/ui';
import { Eq, Tex } from '../_ray-tracing/Tex';
import { AttentionExplorer } from './AttentionExplorer';
import { AttentionSteps } from './AttentionSteps';
import { BatchDemo } from './BatchDemo';
import FACTS from './data/facts.json';
import { EmbeddingDiagram, ModelDiagram } from './diagrams';
import { LossChart, Snapshots } from './LossChart';
import { PredictionHeatmap } from './PredictionHeatmap';
import { TokenizerDemo } from './TokenizerDemo';

// How a GPT works, explained through gpt.py, a small character-level GPT I wrote following Andrej Karpathy's
// "Let's build GPT" lecture and trained on tiny Shakespeare. Every number and figure comes from a real training run of
// the file as it is on GitHub (see app/blog/_gpt/data). The general post blocks are shared with the other posts.

const r = String.raw;
const f2 = (v: number) => v.toFixed(2);
const pc = (v: number) => `${(v * 100).toFixed(v >= 0.995 ? 1 : 0)}%`;

function Shot({ src, w, h, alt, children }: { src: string; w: number; h: number; alt: string; children: ReactNode }) {
  return (
    <figure className="bp-fig gp-paper">
      <a href={src} data-lightbox aria-label={`${alt} (opens the full-size image)`}>
        <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
      </a>
      <figcaption>{children}</figcaption>
    </figure>
  );
}

function Sample({ children }: { children: string }) {
  return <pre className="gp-sample gp-sample-static">{children}</pre>;
}

const MAP: [lines: string, name: string, what: string, id: string][] = [
  ['5–17', 'hyperparameters', 'every size and setting, in one place', 'code'],
  ['21–38', 'the data', 'read the text, build the vocabulary, encode, split', 'tokens'],
  ['41–48', 'get_batch', 'cut random windows out of the text', 'batches'],
  ['50–62', 'estimate_loss', 'measure the loss on train and validation', 'batches'],
  ['64–89', 'Head', 'one head of self-attention', 'attention'],
  ['92–104', 'MultiHeadAttention', 'six heads side by side', 'heads'],
  ['106–119', 'FeedFoward', 'a small network for each position', 'ffwd'],
  ['121–136', 'Block', 'attention, then the network, with residuals', 'block'],
  ['138–194', 'GPTLanguageModel', 'the model: embeddings, blocks, the guess, generate()', 'model'],
  ['196–218', 'training', 'build the model, then 5,000 steps of AdamW', 'training'],
  ['220–223', 'generation', 'write 500 new characters', 'generate']
];

export function GptPost() {
  const F = FACTS;
  return (
    <>
      <p className="lede">
        A GPT does one thing. Given some text, it guesses what comes next. Add its guess to the text and ask again, and
        again, and it writes. Everything inside it, the embeddings, the attention, the stack of layers, exists to make
        that one guess better.
      </p>
      <p>
        This post explains how that works through <code>gpt.py</code>, a small GPT I wrote by following Andrej
        Karpathy&apos;s lecture{' '}
        <a href="https://www.youtube.com/watch?v=kCc8FmEb1nY" target="_blank" rel="noopener">
          Let&apos;s build GPT: from scratch, in code, spelled out
        </a>
        . It is one Python file of 223 lines. It reads about a megabyte of Shakespeare one character at a time, trains a
        transformer with 10.8 million parameters to predict the next character, and then writes new
        &ldquo;Shakespeare&rdquo; of its own. The design is the same as GPT-2&apos;s, only smaller, so every idea in it
        carries over to the models people use every day. I go through the whole file in the order the data flows through
        it, with the maths written out. The figures are built from the real weights of the model after I trained it, and
        most of them are interactive.{' '}
        <a href="https://github.com/Bugitoy/GPT-style-Transformer" target="_blank" rel="noopener">
          The code is on GitHub
        </a>
        .
      </p>

      <Stats
        items={[
          ['223', 'lines of Python'],
          ['10.8M', 'parameters'],
          ['65', 'characters it knows'],
          ['256', 'characters of context'],
          ['6 × 6', 'layers × attention heads'],
          [`${F.minutes} min`, 'to train on a laptop GPU']
        ]}
      />

      <Toc
        items={[
          ['idea', 'The idea: guess the next character'],
          ['code', 'The code at a glance'],
          ['tokens', 'From text to numbers'],
          ['batches', 'Batches: thousands of guesses at once'],
          ['embed', 'From an integer to a vector'],
          ['model', 'The whole model'],
          ['attention', 'Self-attention'],
          ['heads', 'Six heads at once'],
          ['ffwd', 'The feed-forward network'],
          ['block', 'Residuals and layer norm'],
          ['loss', 'From vectors to a guess, and a score'],
          ['training', 'Training'],
          ['generate', 'Writing new text'],
          ['running', 'Running it'],
          ['limits', 'What this version can’t do'],
          ['next', 'From here to ChatGPT']
        ]}
      />

      <h2 id="idea">The idea: guess the next character</h2>
      <p>
        A language model is a function that takes some text and returns a probability for every possible next character.
        Give my trained model <code>To be, or not to b</code> and it puts {pc(F.toBe.e)} of its probability on{' '}
        <code>e</code>. That one is easy. Give it <code>ROMEO:</code>, a new line and <code>O Juli</code>, and it puts{' '}
        {pc(F.juliet.e)} on <code>e</code>: it has learned the name. After <code>My lord, I</code> there are two good
        options, and it splits its bet between them: 60% on a space, and 39% on an apostrophe, for <em>I&apos;ll</em>,{' '}
        <em>I&apos;m</em> or <em>I&apos;d</em>.
      </p>
      <p>
        To <em>write</em>, the model runs in a loop. It turns the text so far into probabilities, picks one character at
        random according to them, adds it to the end, and repeats. Picking at random, rather than always taking the most
        likely character, keeps the text from going round in circles; we&apos;ll see what happens without it. Here is
        what the model wrote, starting from nothing but a newline:
      </p>
      <Sample>{F.teaser}</Sample>
      <p>
        It isn&apos;t Shakespeare, but think about what it had to learn from scratch, knowing nothing but which
        characters follow which: that speeches start with a name in capitals and a colon, that lines are about the same
        length, how to spell most words, and which words belong in a play from four hundred years ago. No rules were
        written for any of it. All of it is in 10.8 million numbers, tuned to make the next-character guess a little
        better, 5,000 times over.
      </p>

      <h2 id="code">The code at a glance</h2>
      <p>
        <code>gpt.py</code> reads top to bottom in the same order as this post. It needs only PyTorch: tensors,
        automatic gradients, and the building blocks in <code>torch.nn</code>. (If those are new, my{' '}
        <a href="/blog/pytorch-tutorial">PyTorch tutorial</a> covers them from scratch.)
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Lines</th>
              <th>Part</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            {MAP.map(([lines, name, what, id]) => (
              <tr key={name}>
                <td>{lines}</td>
                <td>
                  <a href={`#${id}`}>
                    <code>{name}</code>
                  </a>
                </td>
                <td>{what}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Every size and setting sits at the top:</p>
      <Code
        file="gpt.py · lines 5–17"
        lang="python"
      >{`batch_size = 64 # how many independent sequences will we process in parallel?
block_size = 256 # what is the maximum context length for predictions?
max_iters = 5000
eval_interval = 500
learning_rate = 3e-4
device = 'cuda' if torch.cuda.is_available() else 'cpu'
eval_iters = 200
n_embd = 384
n_head = 6
n_layer = 6
dropout = 0.2`}</Code>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Setting</th>
              <th>Value</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>batch_size</code>
              </td>
              <td>64</td>
              <td>stretches of text processed together in one training step</td>
            </tr>
            <tr>
              <td>
                <code>block_size</code>
              </td>
              <td>256</td>
              <td>the context: the most characters the model can look back over</td>
            </tr>
            <tr>
              <td>
                <code>max_iters</code>
              </td>
              <td>5000</td>
              <td>training steps</td>
            </tr>
            <tr>
              <td>
                <code>eval_interval</code>, <code>eval_iters</code>
              </td>
              <td>500, 200</td>
              <td>every 500 steps, measure the loss on 200 batches of each split</td>
            </tr>
            <tr>
              <td>
                <code>learning_rate</code>
              </td>
              <td>3e-4</td>
              <td>how big a step the optimizer takes</td>
            </tr>
            <tr>
              <td>
                <code>n_embd</code>
              </td>
              <td>384</td>
              <td>the length of the vector that stands for each character inside the model</td>
            </tr>
            <tr>
              <td>
                <code>n_head</code>, <code>n_layer</code>
              </td>
              <td>6, 6</td>
              <td>attention heads per layer, and layers (blocks) stacked on top of each other</td>
            </tr>
            <tr>
              <td>
                <code>dropout</code>
              </td>
              <td>0.2</td>
              <td>during training, zero a random 20% of some values, to fight overfitting</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The comments in the code describe tensor shapes with three letters, and so will I. <strong>B</strong> is the
        batch (64 sequences), <strong>T</strong> is time, the position in the sequence (up to 256), and{' '}
        <strong>C</strong> is channels, the length of each vector (384). A tensor of shape (B, T, C) holds one
        384-number vector for every position of every sequence in the batch.
      </p>

      <h2 id="tokens">From text to numbers</h2>
      <p>
        The training data is <code>input.txt</code>, known as <em>tiny Shakespeare</em>: 40,000 lines from his plays run
        together, 1,115,394 characters in all. Neural networks work on numbers, so the first job is to turn text into
        numbers and back.
      </p>
      <Code file="gpt.py · lines 22–32" lang="python">{`with open('input.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# here are all the unique characters that occur in this text
chars = sorted(list(set(text)))
vocab_size = len(chars)
# create a mapping from characters to integers
stoi = { ch:i for i,ch in enumerate(chars) }
itos = { i:ch for i,ch in enumerate(chars) }
encode = lambda s: [stoi[c] for c in s] # encoder: take a string, output a list of integers
decode = lambda l: ''.join([itos[i] for i in l]) # decoder: take a list of integers, output a string`}</Code>
      <p>
        <code>set(text)</code> keeps one copy of each distinct character, and sorting it gives them a fixed order. There
        are 65: the newline, the space, eleven punctuation marks, the 26 capitals and the 26 lowercase letters, plus one
        digit. The only digit in the whole file is a 3, from the heading <em>3 KING HENRY VI</em>. A character&apos;s
        number is just its place in that list: <code>stoi</code> (string to integer) maps a character to its number and{' '}
        <code>itos</code> maps it back.
      </p>
      <TokenizerDemo />
      <p>
        These numbers are called <strong>tokens</strong>, and this is the simplest possible tokenizer: one character,
        one token. Real GPTs split text into pieces of words instead. GPT-2&apos;s tokenizer has 50,257 tokens, so a
        common word is usually a single token. That makes sequences several times shorter, at the cost of a far bigger
        vocabulary. Characters keep the vocabulary tiny and the code simple, which suits a model meant to be read.
      </p>
      <Code file="gpt.py · lines 35–38" lang="python">{`data = torch.tensor(encode(text), dtype=torch.long)
n = int(0.9*len(data)) # first 90% will be train, rest val
train_data = data[:n]
val_data = data[n:]`}</Code>
      <p>
        The whole text becomes one long tensor of 1,115,394 integers. The first 90% (1,003,854 characters) is for
        training. The last 10% (111,540 characters) is held back for <strong>validation</strong>: the end of{' '}
        <em>The Taming of the Shrew</em> and the start of <em>The Tempest</em>. The model never trains on it, so its
        score there shows how well it does on text it hasn&apos;t seen, rather than how well it has memorized the text
        it has.
      </p>

      <h2 id="batches">Batches: thousands of guesses at once</h2>
      <p>The model trains on random windows of text, 64 at a time:</p>
      <Code file="gpt.py · get_batch" lang="python">{`def get_batch(split):
    # generate a small batch of data of inputs x and targets y
    data = train_data if split == 'train' else val_data
    ix = torch.randint(len(data) - block_size, (batch_size,))
    x = torch.stack([data[i:i+block_size] for i in ix])
    y = torch.stack([data[i+1:i+block_size+1] for i in ix])
    x, y = x.to(device), y.to(device)
    return x, y`}</Code>
      <p>
        <code>ix</code> holds 64 random starting points. For each one, <code>x</code> is the next 256 characters and{' '}
        <code>y</code> is the same window moved one character to the right. Both are stacked into tensors of shape (64,
        256) and moved to the GPU. The trick is in how <code>x</code> and <code>y</code> line up: <code>y[b, t]</code>{' '}
        is the character that comes right after <code>x[b, t]</code>. So every position is its own training example.
        Given <code>x[b, 0]</code> to <code>x[b, t]</code>, predict <code>y[b, t]</code>.
      </p>
      <BatchDemo />
      <p>
        One window of 256 characters is therefore 256 examples, with every context length from 1 to 256, and one batch
        is 64 × 256 = 16,384 of them. Training on every length is what later lets the model start writing from a single
        character, and keep going until it has a full 256 to look back on.
      </p>
      <p>
        <code>estimate_loss</code> uses the same function to measure progress. It averages the loss over 200 random
        batches of each split, which smooths out the luck of any single batch:
      </p>
      <Code file="gpt.py · estimate_loss" lang="python">{`@torch.no_grad()
def estimate_loss():
    out = {}
    model.eval()
    for split in ['train', 'val']:
        losses = torch.zeros(eval_iters)
        for k in range(eval_iters):
            X, Y = get_batch(split)
            logits, loss = model(X, Y)
            losses[k] = loss.item()
        out[split] = losses.mean()
    model.train()
    return out`}</Code>
      <p>
        Two details matter. <code>@torch.no_grad()</code> tells PyTorch not to record the operations for
        backpropagation, since nothing is learned here, which saves memory and time. And <code>model.eval()</code>{' '}
        switches off dropout while measuring; <code>model.train()</code> switches it back on at the end. That last line
        comes back to bite later.
      </p>

      <h2 id="embed">From an integer to a vector</h2>
      <p>
        A batch arrives as <code>idx</code>, a (B, T) tensor of integers. The first thing the model does turns it into a
        (B, T, C) tensor of vectors. This step confused me for a long time, so it&apos;s worth slowing down.
      </p>
      <p>
        An integer like 47 is just a label. Its size means nothing: <code>i</code> (47) isn&apos;t &ldquo;more&rdquo;
        than <code>F</code> (18). What the model needs is a description of each character it can do arithmetic on, and
        that is a vector. <code>nn.Embedding(65, 384)</code> is a table of 65 rows and 384 columns, filled with
        learnable numbers. Row <Tex>{r`i`}</Tex> is the vector for character <Tex>{r`i`}</Tex>, and looking up{' '}
        <code>idx</code> replaces every integer with its row:
      </p>
      <Eq where="GPTLanguageModel.forward">{r`\text{tok\_emb}[b, t] = W_{\text{tok}}\big[\,\text{idx}[b, t]\,\big] \in \mathbb{R}^{384}, \qquad W_{\text{tok}} \in \mathbb{R}^{65 \times 384}`}</Eq>
      <p>
        The table starts random. Training adjusts the rows, and characters that behave alike end up with similar
        vectors. In my trained model, the vector most like <code>a</code>&apos;s is <code>{F.nn.a}</code>&apos;s, and
        the other way round; the same is true of <code>t</code> and <code>T</code>, and <code>q</code>&apos;s closest is{' '}
        <code>Q</code>. The comma&apos;s nearest neighbours are <code>;</code> and <code>:</code>, and the full
        stop&apos;s are <code>?</code> and <code>!</code>. Nobody told it that a capital is the same letter, or which
        marks end a sentence. It found out because they turn up in the same places.
      </p>
      <p>
        There is a second table, for <strong>positions</strong>. The attention layers coming up look at a set of vectors
        with no built-in sense of order, so without help the model couldn&apos;t tell <em>dog bites man</em> from{' '}
        <em>man bites dog</em>. Each position from 0 to 255 gets its own learned vector, and it is simply added to the
        character&apos;s:
      </p>
      <Code file="gpt.py · GPTLanguageModel.forward" lang="python">{`tok_emb = self.token_embedding_table(idx) # (B,T,C)
pos_emb = self.position_embedding_table(torch.arange(T, device=device)) # (T,C)
x = tok_emb + pos_emb # (B,T,C)`}</Code>
      <p>
        <code>torch.arange(T)</code> is just 0, 1, …, T−1, so <code>pos_emb</code> is the first T rows of the position
        table, shape (T, C). Adding a (T, C) tensor to a (B, T, C) one <em>broadcasts</em>: the same position vectors
        are added to every sequence in the batch. Here is the whole step for the word <em>First</em>, drawn with the
        first {F.embedDims} of the 384 numbers from my trained model&apos;s tables:
      </p>
      <figure className="bp-diagram bp-wide">
        <div className="scroll">
          <EmbeddingDiagram word={F.embed.word} ids={F.embed.ids} tok={F.embed.tok} pos={F.embed.pos} />
        </div>
        <figcaption>
          <b>Two lookups and an add.</b> Orange cells are positive numbers, blue are negative, and the stronger the
          colour, the bigger the number. The same character always gets the same row of the token table; the same
          position always gets the same row of the position table.
        </figcaption>
      </figure>
      <p>
        From here on, every position is a vector of 384 numbers that carries both <em>what</em> the character is and{' '}
        <em>where</em> it is. The rest of the model reads and rewrites these vectors.
      </p>

      <h2 id="model">The whole model</h2>
      <p>
        The transformer comes from the 2017 paper{' '}
        <a href="https://arxiv.org/abs/1706.03762" target="_blank" rel="noopener">
          Attention Is All You Need
        </a>
        , which built it for translation. Its left half, the <strong>encoder</strong>, reads the sentence to translate;
        its right half, the <strong>decoder</strong>, writes the translation one word at a time, looking back at what it
        has written and, through the middle attention layer, at the encoder&apos;s output. A GPT keeps only the decoder,
        and drops that middle layer, since there is no second text to look at. What&apos;s left is a stack of identical
        blocks over the embeddings, with a layer on top that turns each position into a guess:
      </p>
      <figure className="gp-compare bp-wide">
        <div className="gp-compare-grid">
          <a
            href="/blog/gpt/transformer-architecture.webp"
            data-lightbox
            aria-label="The Transformer architecture, Figure 1 of Attention Is All You Need (opens the full-size image)"
          >
            <small>The paper · Figure 1</small>
            <img
              src="/blog/gpt/transformer-architecture.webp"
              alt="The Transformer architecture from Attention Is All You Need: an encoder stack on the left feeding a decoder stack on the right"
              width={1000}
              height={1437}
              loading="lazy"
              decoding="async"
            />
          </a>
          <div>
            <small>gpt.py</small>
            <ModelDiagram />
          </div>
        </div>
        <figcaption>
          <b>Left:</b> the original Transformer (Vaswani et al., 2017). <b>Right:</b> what <code>gpt.py</code> builds,
          also read bottom to top: the decoder alone, without its middle attention layer. The arrows that loop around
          each sublayer are the residual connections.
        </figcaption>
      </figure>
      <p>Look closely and a few more things differ from the paper. Each is a choice GPT-2 also makes:</p>
      <ul>
        <li>
          <strong>Learned positions.</strong> The paper&apos;s positional encoding is a fixed pattern of sine waves;
          here it is a table the model learns, like the token table.
        </li>
        <li>
          <strong>Layer norm before, not after.</strong> The paper normalizes after each residual add (&ldquo;Add &amp;
          Norm&rdquo;). This code normalizes the <em>input</em> of each sublayer instead, and adds one last layer norm
          at the top, <code>ln_f</code>. We&apos;ll see why in the section on residuals.
        </li>
        <li>
          <strong>Dropout</strong> in three places, to make the model generalize rather than memorize.
        </li>
      </ul>
      <p>The model&apos;s constructor builds exactly that picture:</p>
      <Code
        file="gpt.py · GPTLanguageModel.__init__"
        lang="python"
      >{`self.token_embedding_table = nn.Embedding(vocab_size, n_embd)
self.position_embedding_table = nn.Embedding(block_size, n_embd)
self.blocks = nn.Sequential(*[Block(n_embd, n_head=n_head) for _ in range(n_layer)])
self.ln_f = nn.LayerNorm(n_embd) # final layer norm
self.lm_head = nn.Linear(n_embd, vocab_size)
self.apply(self._init_weights)`}</Code>
      <p>
        <code>nn.Sequential</code> chains the six blocks, so <code>self.blocks(x)</code> runs them in order, each taking
        the (B, T, C) output of the one before. The 10,788,929 learnable numbers are spread like this:
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Part</th>
              <th>Shape</th>
              <th>Parameters</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>token embedding table</td>
              <td>65 × 384</td>
              <td>24,960</td>
              <td>0.2%</td>
            </tr>
            <tr>
              <td>position embedding table</td>
              <td>256 × 384</td>
              <td>98,304</td>
              <td>0.9%</td>
            </tr>
            <tr>
              <td>attention, × 6 blocks</td>
              <td>6 heads of 3 × (384 × 64), then 384 × 384 + 384</td>
              <td>3,541,248</td>
              <td>32.8%</td>
            </tr>
            <tr>
              <td>feed-forward, × 6 blocks</td>
              <td>384 × 1536 + 1536, then 1536 × 384 + 384</td>
              <td>7,089,408</td>
              <td>65.7%</td>
            </tr>
            <tr>
              <td>layer norms, 13 of them</td>
              <td>384 + 384 each</td>
              <td>9,984</td>
              <td>0.1%</td>
            </tr>
            <tr>
              <td>lm_head</td>
              <td>384 × 65 + 65</td>
              <td>25,025</td>
              <td>0.2%</td>
            </tr>
            <tr>
              <td>
                <strong>total</strong>
              </td>
              <td></td>
              <td>
                <strong>10,788,929</strong>
              </td>
              <td>100%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Two thirds of the model is the feed-forward networks, and a third is attention. The parts that deal with
        characters directly, at either end, hardly register. Now for the blocks, starting with the part that gives the
        transformer its name.
      </p>

      <h2 id="attention">Self-attention</h2>
      <h3>The problem: characters need to talk</h3>
      <p>
        After the embeddings, each position&apos;s vector knows its own character and place, and nothing else. But
        predicting what follows <code>Juli</code> takes more than the <code>i</code>: the earlier letters matter, and so
        does the name of whoever is speaking. Each position needs a way to pull in information from the ones before it,
        and <em>only</em> from the ones before it. When the model writes, the future doesn&apos;t exist yet, so it
        can&apos;t learn to depend on it.
      </p>
      <p>
        The simplest version of that is an average. Replace each position&apos;s vector with the mean of itself and
        everything before it:
      </p>
      <Eq>{r`\bar{x}_t = \frac{1}{t+1}\sum_{j=0}^{t} x_j`}</Eq>
      <p>
        A loop would do it, but there is a neater way that is the key to the whole section. Build a T × T matrix with
        zeros above the diagonal and each row filled with equal weights that add to 1. Multiplying it by the (T, C)
        matrix of vectors gives all the averages at once, because row <Tex>{r`t`}</Tex> of the result is the weighted
        sum of the vectors that row <Tex>{r`t`}</Tex> of the weights picks out:
      </p>
      <Eq>{r`\underbrace{\begin{pmatrix} 1 & 0 & 0 & 0 \\ \tfrac12 & \tfrac12 & 0 & 0 \\ \tfrac13 & \tfrac13 & \tfrac13 & 0 \\ \tfrac14 & \tfrac14 & \tfrac14 & \tfrac14 \end{pmatrix}}_{\text{weights } (T \times T)} \begin{pmatrix} x_0 \\ x_1 \\ x_2 \\ x_3 \end{pmatrix} = \begin{pmatrix} x_0 \\ \tfrac12(x_0 + x_1) \\ \tfrac13(x_0 + x_1 + x_2) \\ \tfrac14(x_0 + x_1 + x_2 + x_3) \end{pmatrix}`}</Eq>
      <p>
        The same weights come out of a softmax. Start with a matrix of zeros, set everything above the diagonal to{' '}
        <Tex>{r`-\infty`}</Tex>, and take the softmax of each row. Since <Tex>{r`e^{-\infty} = 0`}</Tex> and{' '}
        <Tex>{r`e^0 = 1`}</Tex>, every allowed position gets an equal share and every future one gets nothing. The code
        does exactly this, with one change: instead of zeros, it starts from <em>scores</em> that depend on the
        characters. A position can then take more from the characters that matter to it, and less from the rest.
      </p>

      <h3>Queries, keys and values</h3>
      <p>
        Where do the scores come from? Each position makes three vectors from its own, each through its own linear
        layer, shrinking 384 numbers to 64:
      </p>
      <ul>
        <li>
          a <strong>query</strong>, <Tex>{r`q`}</Tex>: what this position is looking for;
        </li>
        <li>
          a <strong>key</strong>, <Tex>{r`k`}</Tex>: what this position has to offer;
        </li>
        <li>
          a <strong>value</strong>, <Tex>{r`v`}</Tex>: what this position hands over to whoever picks it.
        </li>
      </ul>
      <p>
        The score between position <Tex>{r`t`}</Tex> and an earlier position <Tex>{r`j`}</Tex> is the dot product of the
        query of <Tex>{r`t`}</Tex> with the key of <Tex>{r`j`}</Tex>. A dot product is large when two vectors point the
        same way, so a query finds the keys that match it. Put every query in the rows of a matrix <Tex>{r`Q`}</Tex> and
        every key in <Tex>{r`K`}</Tex>, and one matrix product gives all the scores at once. The paper writes the whole
        of attention in one line:
      </p>
      <Eq where="Head.forward">{r`\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}} + M\right) V, \qquad M_{tj} = \begin{cases} 0 & j \le t \\ -\infty & j > t \end{cases}`}</Eq>
      <p>
        <Tex>{r`d_k`}</Tex> is the length of a key, 64 here, and <Tex>{r`M`}</Tex> is the mask that hides the future.
        This is the code, one head of it:
      </p>
      <Code file="gpt.py · Head" lang="python">{`class Head(nn.Module):
    """ one head of self-attention """

    def __init__(self, head_size):
        super().__init__()
        self.key = nn.Linear(n_embd, head_size, bias=False)
        self.query = nn.Linear(n_embd, head_size, bias=False)
        self.value = nn.Linear(n_embd, head_size, bias=False)
        self.register_buffer('tril', torch.tril(torch.ones(block_size, block_size)))

        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        # input of size (batch, time-step, channels)
        # output of size (batch, time-step, head size)
        B,T,C = x.shape
        k = self.key(x)   # (B,T,hs)
        q = self.query(x) # (B,T,hs)
        # compute attention scores ("affinities")
        wei = q @ k.transpose(-2,-1) * k.shape[-1]**-0.5 # (B, T, hs) @ (B, hs, T) -> (B, T, T)
        wei = wei.masked_fill(self.tril[:T, :T] == 0, float('-inf')) # (B, T, T)
        wei = F.softmax(wei, dim=-1) # (B, T, T)
        wei = self.dropout(wei)
        # perform the weighted aggregation of the values
        v = self.value(x) # (B,T,hs)
        out = wei @ v # (B, T, T) @ (B, T, hs) -> (B, T, hs)
        return out`}</Code>
      <p>
        <code>k.transpose(-2,-1)</code> swaps the last two dimensions, turning each (T, 64) matrix of keys into (64, T),
        so <code>q @ k</code> multiplies (T, 64) by (64, T) and gives (T, T): one score for every pair of positions, for
        every sequence in the batch. The figure below runs those lines on real numbers. The prompt is &ldquo;
        {F.short}&rdquo;, and the scores are the ones my trained model computed. Step through it, and switch heads to
        see how differently they score the same text.
      </p>
      <AttentionSteps />
      <p>
        The final line, <code>out = wei @ v</code>, is the weighted average from before, but with these learned weights
        and over the values: each position&apos;s output is a mix of the value vectors of the positions it attends to,
        in the proportions of its row. That is a (T, T) matrix times a (T, 64) one, giving (T, 64).
      </p>

      <h3>Why divide by √64</h3>
      <p>
        Suppose the 64 numbers in a query and a key are independent, each with mean 0 and variance 1. Their dot product
        is a sum of 64 products, each with variance 1, so the score has variance 64 and a typical size of{' '}
        <Tex>{r`\sqrt{64} = 8`}</Tex>. Softmax exaggerates differences: feed it scores that far apart and nearly all the
        weight lands on the largest one. A head like that can only ever copy one position, and since the softmax is flat
        almost everywhere, the gradients through it all but vanish and it learns slowly. Multiplying by{' '}
        <code>k.shape[-1]**-0.5</code>, that is <Tex>{r`1/\sqrt{64} = 1/8`}</Tex>, brings the variance back to 1. In the
        figure above, tick <em>Skip the ÷ 8</em> on the softmax step to see the same scores without it: the weights
        bunch up onto one or two characters.
      </p>

      <h3>The mask</h3>
      <p>
        <code>torch.tril(torch.ones(256, 256))</code> is a 256 × 256 matrix of ones on and below the diagonal and zeros
        above it. <code>register_buffer</code> stores it in the module, so it moves to the GPU with the model, without
        making it a parameter the optimizer would change. <code>self.tril[:T, :T]</code> cuts it down to the actual
        sequence length, which matters while generating, when T starts at 1. Wherever it is 0, the score becomes{' '}
        <Tex>{r`-\infty`}</Tex>, and the softmax turns that into a weight of exactly 0.
      </p>
      <p>
        That one line is what makes this a <em>decoder</em>. Delete it and every position could see the whole sequence,
        which is what an encoder does. That is right for reading a sentence to translate, but wrong for predicting the
        next character, because the answer would be sitting in plain sight.
      </p>
      <Note label="Self-attention">
        The queries, keys and values all come from the same <code>x</code>, which is what makes it <em>self</em>
        -attention. In the paper&apos;s middle decoder layer, the keys and values come from the encoder instead
        (cross-attention). That is the layer a GPT drops.
      </Note>

      <h2 id="heads">Six heads at once</h2>
      <p>
        One head can only mix positions in one way. So each block runs six heads side by side, each with its own
        queries, keys and values, and joins their results:
      </p>
      <Code file="gpt.py · MultiHeadAttention" lang="python">{`class MultiHeadAttention(nn.Module):
    """ multiple heads of self-attention in parallel """

    def __init__(self, num_heads, head_size):
        super().__init__()
        self.heads = nn.ModuleList([Head(head_size) for _ in range(num_heads)])
        self.proj = nn.Linear(head_size * num_heads, n_embd)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        out = torch.cat([h(x) for h in self.heads], dim=-1)
        out = self.dropout(self.proj(out))
        return out`}</Code>
      <p>
        <code>head_size</code> is <code>n_embd // n_head</code> = 384 / 6 = 64, so the six outputs of (B, T, 64),
        concatenated along the last dimension, make (B, T, 384) again. <code>proj</code>, a 384 × 384 linear layer, then
        mixes what the heads found back together. This is the paper&apos;s Figure 2, with <Tex>{r`h = 6`}</Tex>:
      </p>
      <Shot
        src="/blog/gpt/attention-figures.webp"
        w={1400}
        h={998}
        alt="Figure 2 of Attention Is All You Need: scaled dot-product attention on the left, and multi-head attention, several of them in parallel followed by a concat and a linear layer, on the right"
      >
        <b>The paper · Figure 2.</b> Left: one head, the five lines of <code>Head.forward</code>. Right:{' '}
        <code>MultiHeadAttention</code>, h heads side by side, concatenated and projected.
      </Shot>
      <p>
        Because each head learns its own query, key and value layers, the heads end up looking for different things.
        Here is what all 36 heads in my model (6 per layer, 6 layers) do with a passage from the validation text:
      </p>
      <AttentionExplorer src="/blog/gpt/attention.json" start={F.explorerStart as [number, number]} />
      <p>Some jobs stand out once you measure where each head&apos;s weight goes over the passage:</p>
      <ul>
        <li>
          <strong>Layer 1 looks at the last character or two.</strong> Five of its six heads put a third or more of
          their weight on the previous character, up to 42%; their squares in the grid are a bright line just under the
          diagonal. That is the information a simple bigram model would use, gathered first.
        </li>
        <li>
          <strong>Some heads find where the current word began.</strong> Heads 1 and 5 of layer 3 give 29% of their
          weight to the first letter of the word being spelled, which says a lot about how the word can end.
        </li>
        <li>
          <strong>Some find the line breaks.</strong> Layer 3 head 3 gives the newlines six times their share of its
          weight: where a line starts, and so how long the current one has run.
        </li>
        <li>
          <strong>Some watch the speakers.</strong> The two names, <code>BAPTISTA:</code> and <code>HORTENSIO</code>,
          are a sixth of the passage, but several heads in the later layers give them close to half their weight. Layer
          6 head 5, the one the figure opens on, gives them 54%.
        </li>
      </ul>
      <p>
        Many heads are not so tidy. The heads of layer 2 spread their weight thinly over the last fifteen to thirty
        characters, rarely more than a tenth of it on any one, more like a summary of the recent text than a lookup. A
        head&apos;s job only fully makes sense alongside what the layers around it do. These patterns are for one
        passage, too: what a head attends to changes with the text.
      </p>

      <h2 id="ffwd">The feed-forward network</h2>
      <p>
        Attention moves information between positions. Then each position needs to work out what it has gathered, and
        that is the job of a small two-layer network, applied to every position on its own:
      </p>
      <Code file="gpt.py · FeedFoward" lang="python">{`class FeedFoward(nn.Module):
    """ a simple linear layer followed by a non-linearity """

    def __init__(self, n_embd):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(n_embd, 4 * n_embd),
            nn.ReLU(),
            nn.Linear(4 * n_embd, n_embd),
            nn.Dropout(dropout),
        )

    def forward(self, x):
        return self.net(x)`}</Code>
      <Eq>{r`\operatorname{FFN}(x) = W_2\,\operatorname{ReLU}(W_1 x + b_1) + b_2, \qquad \operatorname{ReLU}(z) = \max(0, z)`}</Eq>
      <p>
        It widens each vector from 384 numbers to 1,536, the four times expansion the paper uses, passes it through a
        ReLU, which zeroes the negatives, and narrows it back to 384. Without the ReLU in the middle, the two linear
        layers would collapse into a single one; with it, the network can carve its input into cases and respond to each
        differently. (The class name&apos;s missing <em>r</em> comes from the lecture, and I kept it.)
      </p>
      <p>
        <code>nn.Linear</code> only acts on the last dimension, so the same weights run on all B × T positions at once,
        and none of them can see the others. The <code>Block</code>&apos;s docstring sums the split up:{' '}
        <em>communication followed by computation</em>. Attention communicates; the feed-forward network computes. It
        also holds two thirds of the parameters, and is where most of what the model knows ends up.
      </p>

      <h2 id="block">Residuals and layer norm</h2>
      <p>A block wraps the two in the two pieces that let six of them be stacked and still train:</p>
      <Code file="gpt.py · Block" lang="python">{`class Block(nn.Module):
    """ Transformer block: communication followed by computation """

    def __init__(self, n_embd, n_head):
        # n_embd: embedding dimension, n_head: the number of heads we'd like
        super().__init__()
        head_size = n_embd // n_head
        self.sa = MultiHeadAttention(n_head, head_size)
        self.ffwd = FeedFoward(n_embd)
        self.ln1 = nn.LayerNorm(n_embd)
        self.ln2 = nn.LayerNorm(n_embd)

    def forward(self, x):
        x = x + self.sa(self.ln1(x))
        x = x + self.ffwd(self.ln2(x))
        return x`}</Code>
      <p>
        <strong>The residual connection</strong> is the <code>x = x + …</code>. Neither sublayer replaces <code>x</code>
        ; each adds a correction to it. Picture <code>x</code> as a stream flowing straight from the embeddings to the
        output, with twelve sublayers along the way, each reading from it and adding back into it. It helps training
        most. Backpropagation carries the gradient back through an addition unchanged, so the loss can reach the first
        layers directly, rather than through every layer above them, where it could shrink to nothing. And since a
        freshly initialized sublayer adds only something small, each block starts out close to doing nothing, and learns
        from there.
      </p>
      <p>
        <strong>Layer norm</strong> keeps the numbers in a healthy range. For each position on its own, it shifts and
        scales the 384 numbers to mean 0 and variance 1, then applies a learned scale <Tex>{r`\gamma`}</Tex> and shift{' '}
        <Tex>{r`\beta`}</Tex>, 384 of each:
      </p>
      <Eq where="nn.LayerNorm">{r`\operatorname{LN}(x) = \gamma \odot \frac{x - \mu}{\sqrt{\sigma^2 + \epsilon}} + \beta, \qquad \mu = \frac{1}{384}\sum_{i} x_i, \quad \sigma^2 = \frac{1}{384}\sum_{i} (x_i - \mu)^2`}</Eq>
      <p>
        <Tex>{r`\epsilon`}</Tex> is a tiny constant (<Tex>{r`10^{-5}`}</Tex>) that keeps it from dividing by zero. Here
        each sublayer reads a normalized <em>copy</em> of the stream, <code>ln1(x)</code>, while the stream itself is
        never normalized. That is the pre-norm arrangement, and why it trains more stably than the paper&apos;s
        post-norm one: the straight path from top to bottom stays clean. The price is that the stream&apos;s numbers can
        grow as each block adds to them, which is why there is one more layer norm, <code>ln_f</code>, after the last
        block.
      </p>

      <h2 id="loss">From vectors to a guess, and a score</h2>
      <p>
        After the six blocks, the rest of <code>forward</code> turns vectors into predictions:
      </p>
      <Code file="gpt.py · GPTLanguageModel.forward" lang="python">{`x = self.blocks(x) # (B,T,C)
x = self.ln_f(x) # (B,T,C)
logits = self.lm_head(x) # (B,T,vocab_size)

if targets is None:
    loss = None
else:
    B, T, C = logits.shape
    logits = logits.view(B*T, C)
    targets = targets.view(B*T)
    loss = F.cross_entropy(logits, targets)

return logits, loss`}</Code>
      <p>
        <code>lm_head</code> is a linear layer from 384 numbers to 65: one score, or <strong>logit</strong>, per
        character in the vocabulary, at every position. The softmax turns logits into probabilities, positive and adding
        up to 1:
      </p>
      <Eq>{r`p_i = \frac{e^{z_i}}{\sum_{j=0}^{64} e^{z_j}}`}</Eq>
      <p>
        The <strong>loss</strong> scores a guess by the probability it gave the character that actually came next:
      </p>
      <Eq where="F.cross_entropy">{r`\text{loss} = -\frac{1}{BT}\sum_{b,t} \ln p_{\,y[b,t]}`}</Eq>
      <p>
        If the model gave the right character a probability of 1, it pays <Tex>{r`-\ln 1 = 0`}</Tex>. At 0.5 it pays
        0.69; at 0.01, 4.6. The loss is the average over all 16,384 positions in the batch. That is why the code
        flattens the logits from (B, T, 65) to (16384, 65) and the targets to (16384): <code>F.cross_entropy</code>{' '}
        expects one row of scores per example. It also does the softmax itself, which is why <code>forward</code>{' '}
        returns raw logits.
      </p>
      <p>
        This gives a number to check before training starts. A model that knows nothing should spread its probability
        evenly, <Tex>{r`1/65`}</Tex> on every character, for a loss of{' '}
        <Tex>{r`-\ln\tfrac{1}{65} = \ln 65 \approx 4.17`}</Tex>. My run printed {f2(F.step0.train)} at step 0, close to
        it. That is thanks to <code>_init_weights</code>:
      </p>
      <Code file="gpt.py · GPTLanguageModel._init_weights" lang="python">{`def _init_weights(self, module):
    if isinstance(module, nn.Linear):
        torch.nn.init.normal_(module.weight, mean=0.0, std=0.02)
        if module.bias is not None:
            torch.nn.init.zeros_(module.bias)
    elif isinstance(module, nn.Embedding):
        torch.nn.init.normal_(module.weight, mean=0.0, std=0.02)`}</Code>
      <p>
        <code>self.apply</code> calls it on every layer in the model. With weights this small, every logit starts near
        0, so every probability starts near <Tex>{r`1/65`}</Tex>, and the model starts out unsure rather than wrong.
        With PyTorch&apos;s default initialization instead, I measured a starting loss of {f2(F.initLoss.default)}{' '}
        against {f2(F.initLoss.custom)}. At six layers the difference is small. It matters more as models get deeper,
        which is why GPT-2 initializes the same way, and also scales down the weights of the layers that write into the
        residual stream.
      </p>
      <p>
        Here is the loss at the level of single characters. The trained model reads a speech from the validation text,
        and every character is shaded by how surprised it was, that is, by the <Tex>{r`-\ln p`}</Tex> that character
        adds to the loss:
      </p>
      <PredictionHeatmap />
      <p>
        The surprise sits at the starts of words. In this speech, a word&apos;s first letter costs 2.9 on average and
        each letter after it 1.0, and once a word is under way it is often free: after <code>PETR</code> the model is
        certain of <code>UCHIO:</code>. Spaces and line breaks cost almost nothing; it gave every line break here at
        least 83%. The biggest surprise is <em>dowry</em>. After <code>What do</code> it bet 70% on <code>t</code> (
        <em>What dost…</em>), and after <code>dow</code> it was 99.95% sure of <code>n</code>. This speech is easier
        than most: over the whole validation split, the model&apos;s average is {f2(F.final.val)}.
      </p>
      <p>
        A loss is easier to feel as a <strong>perplexity</strong>, <Tex>{r`e^{\text{loss}}`}</Tex>: the number of
        equally likely characters you would be choosing between to be that unsure. At the start it is 65. A validation
        loss of {f2(F.final.val)} is a perplexity of {Math.exp(F.final.val).toFixed(1)}: on average, the model is as
        unsure as someone choosing between about {Math.round(Math.exp(F.final.val))} characters.
      </p>

      <h2 id="training">Training</h2>
      <p>Training repeats four lines 5,000 times:</p>
      <Code file="gpt.py · lines 196–218" lang="python">{`model = GPTLanguageModel()
m = model.to(device)
# print the number of parameters in the model
print(sum(p.numel() for p in m.parameters())/1e6, 'M parameters')

# create a PyTorch optimizer
optimizer = torch.optim.AdamW(model.parameters(), lr=learning_rate)

for iter in range(max_iters):

    # every once in a while evaluate the loss on train and val sets
    if iter % eval_interval == 0 or iter == max_iters - 1:
        losses = estimate_loss()
        print(f"step {iter}: train loss {losses['train']:.4f}, val loss {losses['val']:.4f}")

    # sample a batch of data
    xb, yb = get_batch('train')

    # evaluate the loss
    logits, loss = model(xb, yb)
    optimizer.zero_grad(set_to_none=True)
    loss.backward()
    optimizer.step()`}</Code>
      <ol className="bp-steps">
        <li>
          <b>Get a batch</b> of 64 random windows.
        </li>
        <li>
          <b>Run the model forward</b> to get the loss on its 16,384 guesses.
        </li>
        <li>
          <b>Run it backward.</b> <code>zero_grad</code> clears the gradients from the last step (PyTorch adds to them
          otherwise), and <code>loss.backward()</code> works out, for each of the 10.8 million parameters, which
          direction would lower the loss.
        </li>
        <li>
          <b>Step.</b> <code>optimizer.step()</code> nudges every parameter that way. AdamW is gradient descent with two
          refinements: it keeps a running average of each parameter&apos;s gradients, which smooths out noisy batches,
          and scales each parameter&apos;s step by how large its gradients usually are. The <em>W</em> is weight decay,
          a slight pull of every weight towards zero.
        </li>
      </ol>
      <p>
        5,000 steps of 16,384 characters is 82 million predictions, on a training split of only 1 million characters.
        The model sees every part of the text about 80 times over, and that shows in the losses:
      </p>
      <LossChart />
      <p>
        The first 500 steps do most of the work: the loss falls from {f2(F.step0.val)} to 1.92 as the model learns which
        characters are common and which tend to follow which. After that it improves more and more slowly, and then
        something else happens. By the script&apos;s own measurements, validation loss is lowest at step 3,000, at
        1.486, and then turns back up, to {f2(F.final.val)} by the end, while training loss keeps falling, to{' '}
        {f2(F.final.train)}.
      </p>
      <p>
        That widening gap is <strong>overfitting</strong>. Having seen the training text dozens of times, the model
        starts memorizing it: details that make it better at that text and worse at any other. Dropout slows this down
        but doesn&apos;t stop it, and the script has no other defence, so the model it finishes with is not its best
        one. Saving the weights whenever validation loss reaches a new low, and keeping that copy (called{' '}
        <em>early stopping</em>), would have kept the model from step 3,000. More data, or a smaller model, would push
        the turning point later.
      </p>
      <p>
        I saved the model every 500 steps and had each copy write from the same starting point with the same random
        seed. Slide through to watch it learn: random characters, then the shapes of words and lines, then names and
        real words, then something like verse. From step 1,500 on, every copy opens with <code>JULIET:</code> and{' '}
        <code>O</code>. Given the same random numbers, models that agree about what is likely make the same picks.
      </p>
      <Snapshots />

      <h2 id="generate">Writing new text</h2>
      <p>Generation is the loop from the start of the post, in code:</p>
      <Code file="gpt.py · GPTLanguageModel.generate" lang="python">{`def generate(self, idx, max_new_tokens):
    # idx is (B, T) array of indices in the current context
    for _ in range(max_new_tokens):
        # crop idx to the last block_size tokens
        idx_cond = idx[:, -block_size:]
        # get the predictions
        logits, loss = self(idx_cond)
        # focus only on the last time step
        logits = logits[:, -1, :] # becomes (B, C)
        # apply softmax to get probabilities
        probs = F.softmax(logits, dim=-1) # (B, C)
        # sample from the distribution
        idx_next = torch.multinomial(probs, num_samples=1) # (B, 1)
        # append sampled index to the running sequence
        idx = torch.cat((idx, idx_next), dim=1) # (B, T+1)
    return idx`}</Code>
      <ul>
        <li>
          <strong>Crop to 256.</strong> The position table only has 256 rows, so the model can never look further back.
          Once the text is longer, the oldest characters drop off the front.
        </li>
        <li>
          <strong>Keep the last position.</strong> The model predicts the next character at every position, but only the
          last prediction is new. <code>logits[:, -1, :]</code> keeps that one, shape (B, 65).
        </li>
        <li>
          <strong>Sample.</strong> <code>torch.multinomial</code> picks a character at random with those probabilities:
          60% means it is picked 60% of the time.
        </li>
        <li>
          <strong>Append</strong> it and go round again.
        </li>
      </ul>
      <p>
        The script starts it with <code>torch.zeros((1, 1))</code>: one sequence holding the single token 0, which is
        the newline. So the model starts at the beginning of a line.
      </p>
      <p>
        Why sample at all, rather than take the most likely character every time? That is called <em>greedy</em>{' '}
        decoding, and at first it looks better. Here is how my model starts when it does it:
      </p>
      <Sample>{F.greedy}</Sample>
      <p>
        Line for line, that reads better than the sampled text, because it keeps to the model&apos;s safest choices: the
        commonest words, the commonest phrases, kings and crowns. But it is the same text every time, and safe choices
        feed on each other. About {Math.round(F.greedyLoopAt / 100) * 100} characters in, it falls into this:
      </p>
      <Sample>{F.greedyLoop}</Sample>
      <p>
        Each time round, the likeliest continuation of the loop is more of the loop. This one breaks after four rounds,
        but loops like it are the typical way greedy decoding fails. Sampling sometimes takes the second or fifth
        choice, which is enough to keep the text moving, and makes every run different. Here is a longer passage,
        sampled with <code>torch.multinomial</code> as <code>generate</code> does it:
      </p>
      <Sample>{F.longSample}</Sample>
      <Note label="A bug I found writing this">
        The script calls <code>generate</code> right after the training loop, and the last thing{' '}
        <code>estimate_loss</code> did was <code>model.train()</code>. So the model writes with dropout still on: on
        every step, a random fifth of the values inside it are zeroed. I measured the cost on the same validation
        batches: a loss of {f2(F.dropout.eval)} with dropout off, {f2(F.dropout.train_mode)} with it on. The fix is one
        line, <code>model.eval()</code>, before generating. The samples on this page are written with it off.
      </Note>

      <h2 id="running">Running it</h2>
      <ol className="bp-steps">
        <li>
          <b>Install PyTorch.</b> Follow the selector on{' '}
          <a href="https://pytorch.org/get-started/locally/" target="_blank" rel="noopener">
            pytorch.org
          </a>{' '}
          to get a CUDA build if you have an NVIDIA GPU. The script falls back to the CPU otherwise, but expect it to
          take many hours.
        </li>
        <li>
          <b>Clone the repository.</b> <code>git clone https://github.com/Bugitoy/GPT-style-Transformer</code>.{' '}
          <code>input.txt</code> is already in it.
        </li>
        <li>
          <b>Run it.</b> <code>python gpt.py</code>. It prints the parameter count, a loss line every 500 steps, and 500
          characters of new text at the end. On my laptop&apos;s RTX 5070 Ti it took {F.minutes} minutes, about{' '}
          {F.msPerStep} ms a step.
        </li>
      </ol>
      <p>
        To keep more of what it writes, uncomment the last line of the file, which writes 10,000 characters to{' '}
        <code>more.txt</code>. To train on something else, replace <code>input.txt</code> with any plain text; the
        vocabulary is built from whatever characters it contains.
      </p>

      <h2 id="limits">What this version can’t do</h2>
      <ul>
        <li>
          <strong>It forgets everything when it exits.</strong> There is no <code>torch.save</code>, so every run trains
          from scratch, and the only way to get more text out of a trained model is to have asked for it before the
          script ended.
        </li>
        <li>
          <strong>Dropout during generation</strong>, as above.
        </li>
        <li>
          <strong>The heads run one after another.</strong> <code>MultiHeadAttention</code> loops over six small heads
          in Python. Real implementations compute all the heads in one batched matrix multiply, and modern PyTorch has{' '}
          <code>F.scaled_dot_product_attention</code>, which fuses the whole of <code>Head.forward</code> into one fast
          kernel. Add mixed precision, and the same model would train several times faster.
        </li>
        <li>
          <strong>Generation repeats work.</strong> For every new character, <code>generate</code> runs the whole
          context through the model again, though the keys and values of the earlier positions haven&apos;t changed.
          Real models keep them in a <em>KV cache</em> and only compute the new position.
        </li>
        <li>
          <strong>No learning-rate schedule.</strong> The rate stays at 3e-4 throughout. Larger runs warm it up and then
          decay it, and clip the gradients, to train faster and more stably.
        </li>
        <li>
          <strong>Characters, and only 256 of them.</strong> The model can&apos;t see further back than about four
          lines, and its vocabulary can&apos;t express any character the training text didn&apos;t contain.
        </li>
      </ul>

      <h2 id="next">From here to ChatGPT</h2>
      <p>The architecture doesn&apos;t change between this model and much bigger ones. The numbers do:</p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>gpt.py</th>
              <th>GPT-2 small</th>
              <th>GPT-3</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>parameters</td>
              <td>10.8 million</td>
              <td>124 million</td>
              <td>175 billion</td>
            </tr>
            <tr>
              <td>layers × heads</td>
              <td>6 × 6</td>
              <td>12 × 12</td>
              <td>96 × 96</td>
            </tr>
            <tr>
              <td>vector length (n_embd)</td>
              <td>384</td>
              <td>768</td>
              <td>12,288</td>
            </tr>
            <tr>
              <td>context</td>
              <td>256 characters</td>
              <td>1,024 tokens</td>
              <td>2,048 tokens</td>
            </tr>
            <tr>
              <td>vocabulary</td>
              <td>65 characters</td>
              <td>50,257 tokens</td>
              <td>50,257 tokens</td>
            </tr>
            <tr>
              <td>training text</td>
              <td>1 million characters</td>
              <td>about 40 GB of web pages</td>
              <td>300 billion tokens</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        A model trained like this, on next-token prediction alone, is called <strong>pretrained</strong>. It completes
        documents: ask it a question and it may well answer with more questions, because that is what the text it
        learned from often does. ChatGPT starts from a model like that and fine-tunes it in two more stages: first on
        example conversations written by people, so it learns the shape of an assistant&apos;s answer, then with
        reinforcement learning from human feedback, where people rank its answers and it learns to give the kind they
        prefer. Those stages change what it says, not how it works. Underneath, it is still a stack of the same blocks
        in this file, reading the text so far and guessing what comes next.
      </p>
    </>
  );
}
